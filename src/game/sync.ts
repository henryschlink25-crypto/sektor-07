import Peer, { DataConnection } from 'peerjs';
import { PlayerRole } from './types';

export type ConnectionStatus = 'solo' | 'connecting' | 'waiting' | 'connected' | 'local-tab' | 'timeout' | 'error';

type SyncMessage<TState, TAction> =
  | { kind: 'action'; msgId: string; action: TAction; scenario: string; senderId: string }
  | {
      kind: 'full-state';
      msgId: string;
      state: TState;
      scenario: string;
      hostRole: PlayerRole;
      hostNow: number;
      senderId: string;
    }
  | { kind: 'request-state'; msgId: string; senderId: string }
  | { kind: 'knock'; msgId: string; by: PlayerRole; senderId: string };

const PEER_PREFIX = 'sektor07-esc-v2-';

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function makeMsgId(senderId: string, seq: number): string {
  return `${senderId}-${seq}`;
}

export class HybridSyncManager<TState, TAction> {
  private roomCode: string;
  private isHost: boolean;
  private senderId: string;
  private msgSeq = 0;
  private seenMsgIds: string[] = [];
  private seenMsgSet = new Set<string>();
  private bc: BroadcastChannel | null = null;
  private peer: Peer | null = null;
  private conn: DataConnection | null = null;
  private destroyed = false;
  private retryTimer: number | null = null;
  private retryCount = 0;
  private readonly maxGuestRetries = 14;
  private readonly maxHostRetries = 15;
  private partnerConnectedOnce = false;

  private getCurrentState: () => TState;
  private getScenario: () => string;
  private getMyRole: () => PlayerRole;
  private getLang: () => 'de' | 'en';
  private onRemoteAction: (action: TAction, scenario: string) => void;
  private onFullState: (
    state: TState,
    scenario: string | undefined,
    hostRole: PlayerRole | undefined,
    hostNow: number | undefined
  ) => void;
  private onRemoteKnock: (by: PlayerRole) => void;
  private onPartnerJoin: () => void;
  private onStatusChange: (status: ConnectionStatus, detail?: string) => void;

  constructor(
    roomCode: string,
    isHost: boolean,
    getCurrentState: () => TState,
    getScenario: () => string,
    getMyRole: () => PlayerRole,
    getLang: () => 'de' | 'en',
    onRemoteAction: (action: TAction, scenario: string) => void,
    onFullState: (
      state: TState,
      scenario: string | undefined,
      hostRole: PlayerRole | undefined,
      hostNow: number | undefined
    ) => void,
    onRemoteKnock: (by: PlayerRole) => void,
    onPartnerJoin: () => void,
    onStatusChange: (status: ConnectionStatus, detail?: string) => void
  ) {
    this.roomCode = roomCode.toUpperCase();
    this.isHost = isHost;
    this.senderId = `${isHost ? 'H' : 'G'}-${Math.random().toString(36).slice(2, 9)}`;
    this.getCurrentState = getCurrentState;
    this.getScenario = getScenario;
    this.getMyRole = getMyRole;
    this.getLang = getLang;
    this.onRemoteAction = onRemoteAction;
    this.onFullState = onFullState;
    this.onRemoteKnock = onRemoteKnock;
    this.onPartnerJoin = onPartnerJoin;
    this.onStatusChange = onStatusChange;

    this.initBroadcastChannel();
    this.initPeerJS();
  }

  private txt(de: string, en: string): string {
    return this.getLang() === 'en' ? en : de;
  }

  private nextMsgId(): string {
    this.msgSeq += 1;
    const id = makeMsgId(this.senderId, this.msgSeq);
    this.recordSeen(id);
    return id;
  }

  private recordSeen(id: string): boolean {
    if (this.seenMsgSet.has(id)) return false;
    this.seenMsgSet.add(id);
    this.seenMsgIds.push(id);
    if (this.seenMsgIds.length > 250) {
      const oldest = this.seenMsgIds.shift();
      if (oldest) this.seenMsgSet.delete(oldest);
    }
    return true;
  }

  private initBroadcastChannel() {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      this.bc = new BroadcastChannel(`sektor07-room-${this.roomCode}`);
      this.bc.onmessage = (event: MessageEvent<SyncMessage<TState, TAction>>) => {
        if (this.destroyed) return;
        this.handleMessage(event.data, 'bc');
      };
      if (!this.isHost) {
        this.bc.postMessage({
          kind: 'request-state',
          msgId: this.nextMsgId(),
          senderId: this.senderId,
        } satisfies SyncMessage<TState, TAction>);
      }
    } catch {
      this.bc = null;
    }
  }

  private clearRetryTimer() {
    if (this.retryTimer !== null) {
      window.clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
  }

  private scheduleGuestReconnect() {
    if (this.destroyed || this.isHost) return;
    if (this.retryCount >= this.maxGuestRetries) {
      this.onStatusChange(
        'timeout',
        this.txt(
          `Raum ${this.roomCode} nicht gefunden. Prüfe den Code oder klicke „Erneut versuchen“.`,
          `Room ${this.roomCode} not found. Check the code or click Retry.`
        )
      );
      return;
    }
    if (this.retryTimer !== null) return;

    this.retryCount += 1;
    this.onStatusChange(
      'connecting',
      this.txt(
        `Verbinde mit Raum ${this.roomCode} (Versuch ${this.retryCount}/${this.maxGuestRetries})…`,
        `Connecting to room ${this.roomCode} (attempt ${this.retryCount}/${this.maxGuestRetries})…`
      )
    );

    this.retryTimer = window.setTimeout(() => {
      this.retryTimer = null;
      if (this.destroyed || !this.peer || this.peer.destroyed) return;
      if (this.conn && this.conn.open) return;
      const hostPeerId = `${PEER_PREFIX}${this.roomCode}-HOST`;
      try {
        const conn = this.peer.connect(hostPeerId, { reliable: true });
        this.attachPeerConnection(conn);
      } catch {
        this.scheduleGuestReconnect();
      }
    }, 2200);
  }

  private scheduleHostReclaim() {
    if (this.destroyed || !this.isHost) return;
    if (this.retryCount >= this.maxHostRetries) {
      this.onStatusChange(
        'error',
        this.txt(
          'Raum-ID noch belegt. Bitte kurz warten und neu laden (Lokal-Tab-Sync bleibt aktiv).',
          'Room ID still held by server. Please wait briefly and reload (local tab sync active).'
        )
      );
      return;
    }
    if (this.retryTimer !== null) return;

    this.retryCount += 1;
    this.onStatusChange(
      'connecting',
      this.txt(
        `Reaktiviere Raum ${this.roomCode} (${this.retryCount}/${this.maxHostRetries})…`,
        `Reclaiming room ${this.roomCode} (${this.retryCount}/${this.maxHostRetries})…`
      )
    );

    this.retryTimer = window.setTimeout(() => {
      this.retryTimer = null;
      if (this.destroyed) return;
      this.destroyPeerOnly();
      this.initPeerJS();
    }, 3000);
  }

  public retryConnect() {
    if (this.destroyed) return;
    this.clearRetryTimer();
    this.retryCount = 0;
    this.destroyPeerOnly();
    this.initPeerJS();
    if (!this.isHost && this.bc) {
      try {
        this.bc.postMessage({
          kind: 'request-state',
          msgId: this.nextMsgId(),
          senderId: this.senderId,
        } satisfies SyncMessage<TState, TAction>);
      } catch {
        /* ignore */
      }
    }
  }

  private destroyPeerOnly() {
    try {
      this.conn?.close();
    } catch {
      /* ignore */
    }
    this.conn = null;
    try {
      this.peer?.destroy();
    } catch {
      /* ignore */
    }
    this.peer = null;
  }

  private initPeerJS() {
    const hostPeerId = `${PEER_PREFIX}${this.roomCode}-HOST`;
    const myPeerId = this.isHost ? hostPeerId : `${PEER_PREFIX}${this.roomCode}-GUEST-${this.senderId}`;

    this.onStatusChange(
      this.isHost ? 'waiting' : 'connecting',
      this.isHost
        ? this.txt('Warte auf Partner…', 'Waiting for partner…')
        : this.txt(`Verbinde mit Raum ${this.roomCode}…`, `Connecting to room ${this.roomCode}…`)
    );

    try {
      const peer = new Peer(myPeerId, { debug: 0 });
      this.peer = peer;

      peer.on('open', () => {
        if (this.destroyed) return;
        this.retryCount = 0;
        if (this.isHost) {
          this.onStatusChange('waiting', this.txt('Warte auf Partner…', 'Waiting for partner…'));
        } else {
          const conn = peer.connect(hostPeerId, { reliable: true });
          this.attachPeerConnection(conn);
        }
      });

      peer.on('connection', (incoming) => {
        if (this.destroyed) return;
        this.attachPeerConnection(incoming);
      });

      peer.on('error', (err) => {
        if (this.destroyed) return;
        if (!this.isHost && err?.type === 'peer-unavailable') {
          this.scheduleGuestReconnect();
          return;
        }
        if (this.isHost && err?.type === 'unavailable-id') {
          this.scheduleHostReclaim();
          return;
        }
        const errMsg = this.txt(
          'WebRTC-Signaling offline (Lokal-Tab-Sync aktiv)',
          'WebRTC signaling offline (local tab sync active)'
        );
        this.onStatusChange('error', errMsg);
      });
    } catch {
      this.onStatusChange(
        'error',
        this.txt('Online-Sync nicht verfügbar', 'Online sync unavailable')
      );
    }
  }

  private notifyPartnerJoined() {
    if (!this.partnerConnectedOnce) {
      this.partnerConnectedOnce = true;
      this.onPartnerJoin();
    }
  }

  private attachPeerConnection(conn: DataConnection) {
    if (this.conn && this.conn !== conn) {
      try {
        this.conn.close();
      } catch {
        /* ignore */
      }
    }
    this.conn = conn;

    conn.on('open', () => {
      if (this.destroyed) return;
      this.retryCount = 0;
      this.clearRetryTimer();
      this.onStatusChange('connected', this.txt('Online verbunden (WebRTC)', 'Connected online (WebRTC)'));
      if (this.isHost) {
        this.notifyPartnerJoined();
        this.broadcastFullState(this.getCurrentState());
      } else {
        this.sendToPeer({
          kind: 'request-state',
          msgId: this.nextMsgId(),
          senderId: this.senderId,
        });
      }
    });

    conn.on('data', (raw) => {
      if (this.destroyed) return;
      this.handleMessage(raw as SyncMessage<TState, TAction>, 'peer');
    });

    conn.on('close', () => {
      if (this.destroyed) return;
      this.onStatusChange(
        'waiting',
        this.txt('Partner getrennt – warte auf Wiederverbindung…', 'Partner disconnected — waiting to reconnect…')
      );
      if (!this.isHost) {
        this.scheduleGuestReconnect();
      }
    });
  }

  private handleMessage(msg: SyncMessage<TState, TAction>, via: 'bc' | 'peer') {
    if (!msg || msg.senderId === this.senderId) return;
    if (msg.msgId && !this.recordSeen(msg.msgId)) return;

    if (via === 'bc' && (!this.conn || !this.conn.open)) {
      this.onStatusChange(
        'local-tab',
        this.txt('Verbunden (gleicher Browser / Tab-Sync)', 'Connected (same browser / tab sync)')
      );
    }

    if (msg.kind === 'request-state') {
      if (this.isHost) {
        this.notifyPartnerJoined();
        this.broadcastFullState(this.getCurrentState());
      }
      return;
    }

    if (msg.kind === 'full-state') {
      this.onFullState(msg.state, msg.scenario, msg.hostRole, msg.hostNow);
      return;
    }

    if (msg.kind === 'knock') {
      this.onRemoteKnock(msg.by);
      return;
    }

    if (msg.kind === 'action') {
      this.onRemoteAction(msg.action, msg.scenario);
    }
  }

  private sendToPeer(msg: SyncMessage<TState, TAction>) {
    if (this.conn && this.conn.open) {
      try {
        this.conn.send(msg);
      } catch {
        /* ignore */
      }
    }
  }

  public broadcastFullState(state: TState) {
    if (!this.isHost) return;
    const msg: SyncMessage<TState, TAction> = {
      kind: 'full-state',
      msgId: this.nextMsgId(),
      state,
      scenario: this.getScenario(),
      hostRole: this.getMyRole(),
      hostNow: Date.now(),
      senderId: this.senderId,
    };
    this.sendToPeer(msg);
    if (this.bc) {
      try {
        this.bc.postMessage(msg);
      } catch {
        /* ignore */
      }
    }
  }

  public broadcastAction(action: TAction) {
    const msg: SyncMessage<TState, TAction> = {
      kind: 'action',
      msgId: this.nextMsgId(),
      action,
      scenario: this.getScenario(),
      senderId: this.senderId,
    };
    this.sendToPeer(msg);
    if (this.bc) {
      try {
        this.bc.postMessage(msg);
      } catch {
        /* ignore */
      }
    }
  }

  public broadcastKnock() {
    const msg: SyncMessage<TState, TAction> = {
      kind: 'knock',
      msgId: this.nextMsgId(),
      by: this.getMyRole(),
      senderId: this.senderId,
    };
    this.sendToPeer(msg);
    if (this.bc) {
      try {
        this.bc.postMessage(msg);
      } catch {
        /* ignore */
      }
    }
  }

  public destroy() {
    this.destroyed = true;
    this.clearRetryTimer();
    try {
      this.bc?.close();
    } catch {
      /* ignore */
    }
    this.destroyPeerOnly();
  }
}
