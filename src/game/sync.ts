import Peer, { DataConnection } from 'peerjs';
import { GameAction, GameState, PlayerRole } from './types';

export type ConnectionStatus = 'solo' | 'connecting' | 'waiting' | 'connected' | 'local-tab' | 'error';

interface SyncMessage {
  kind: 'action' | 'request-state' | 'full-state' | 'ping';
  action?: GameAction;
  state?: GameState;
  senderId: string;
}

const PEER_PREFIX = 'sektor07-esc-v1-';

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export class HybridSyncManager {
  private bc: BroadcastChannel | null = null;
  private peer: Peer | null = null;
  private conn: DataConnection | null = null;
  private senderId = Math.random().toString(36).slice(2, 10);
  private destroyed = false;
  private retryTimer: number | null = null;
  private retryCount = 0;
  private readonly maxRetries = 12;

  constructor(
    private roomCode: string,
    private role: PlayerRole,
    private getCurrentState: () => GameState,
    private onRemoteAction: (action: GameAction) => void,
    private onStatusChange: (status: ConnectionStatus, detail?: string) => void
  ) {
    this.initBroadcastChannel();
    this.initPeerJS();
  }

  private initBroadcastChannel() {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      this.bc = new BroadcastChannel(`sektor07-room-${this.roomCode.toUpperCase()}`);
      this.bc.onmessage = (event) => {
        const msg = event.data as SyncMessage;
        if (!msg || msg.senderId === this.senderId) return;
        this.handleMessage(msg, 'bc');
      };
      this.bc.postMessage({
        kind: this.role === 'p2' ? 'request-state' : 'ping',
        senderId: this.senderId,
      } satisfies SyncMessage);
    } catch {
      // BroadcastChannel unavailable
    }
  }

  private scheduleReconnect() {
    if (this.destroyed || this.role !== 'p2') return;
    if (this.retryCount >= this.maxRetries) return;
    if (this.retryTimer !== null) return;

    this.retryCount += 1;
    this.onStatusChange(
      'connecting',
      `Verbinde mit Raum ${this.roomCode} (Versuch ${this.retryCount}/${this.maxRetries})…`
    );

    this.retryTimer = window.setTimeout(() => {
      this.retryTimer = null;
      if (this.destroyed || !this.peer || this.peer.destroyed) return;
      if (this.conn && this.conn.open) return;
      const hostPeerId = `${PEER_PREFIX}${this.roomCode.toUpperCase()}-HOST`;
      try {
        const conn = this.peer.connect(hostPeerId, { reliable: true });
        this.attachPeerConnection(conn);
      } catch {
        this.scheduleReconnect();
      }
    }, 2500);
  }

  private initPeerJS() {
    const cleanCode = this.roomCode.toUpperCase();
    const hostPeerId = `${PEER_PREFIX}${cleanCode}-HOST`;
    const myPeerId = this.role === 'p1' ? hostPeerId : `${PEER_PREFIX}${cleanCode}-GUEST-${this.senderId}`;

    this.onStatusChange(this.role === 'p1' ? 'waiting' : 'connecting');

    try {
      const peer = new Peer(myPeerId, { debug: 0 });
      this.peer = peer;

      peer.on('open', () => {
        if (this.destroyed) return;
        if (this.role === 'p1') {
          this.onStatusChange('waiting', 'Warte auf Spieler 2…');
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
        if (this.role === 'p2' && err?.type === 'peer-unavailable') {
          // Host might still be opening or refreshing — auto-retry!
          this.scheduleReconnect();
          return;
        }
        const errMsg =
          err?.type === 'unavailable-id'
            ? 'Raum-ID kurzzeitig belegt (Lokal-Tab-Sync bleibt aktiv)'
            : 'WebRTC-Signaling offline (Lokal-Tab-Sync aktiv)';
        this.onStatusChange('error', errMsg);
      });
    } catch {
      this.onStatusChange('error', 'Online-Sync nicht verfügbar');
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
      if (this.retryTimer !== null) {
        window.clearTimeout(this.retryTimer);
        this.retryTimer = null;
      }
      this.onStatusChange('connected', 'Online verbunden (WebRTC)');
      if (this.role === 'p1') {
        this.sendToPeer({
          kind: 'full-state',
          state: this.getCurrentState(),
          senderId: this.senderId,
        });
      } else {
        this.sendToPeer({
          kind: 'request-state',
          senderId: this.senderId,
        });
      }
    });

    conn.on('data', (raw) => {
      const msg = raw as SyncMessage;
      if (!msg || msg.senderId === this.senderId) return;
      this.handleMessage(msg, 'peer');
    });

    conn.on('close', () => {
      if (this.destroyed) return;
      if (this.role === 'p1') {
        this.onStatusChange('waiting', 'Partner getrennt – warte auf Wiederverbindung…');
      } else {
        this.scheduleReconnect();
      }
    });
  }

  private handleMessage(msg: SyncMessage, source: 'bc' | 'peer') {
    if (source === 'bc' && (!this.conn || !this.conn.open)) {
      this.onStatusChange('local-tab', 'Lokal verbunden (2 Browser-Tabs)');
    }

    if (msg.kind === 'ping' || msg.kind === 'request-state') {
      if (this.role === 'p1') {
        const reply: SyncMessage = {
          kind: 'full-state',
          state: this.getCurrentState(),
          senderId: this.senderId,
        };
        if (source === 'bc') this.bc?.postMessage(reply);
        else this.sendToPeer(reply);
      }
      return;
    }

    if (msg.kind === 'full-state' && msg.state) {
      this.onRemoteAction({ type: 'SYNC_FULL_STATE', state: msg.state });
      return;
    }

    if (msg.kind === 'action' && msg.action) {
      this.onRemoteAction(msg.action);
    }
  }

  private sendToPeer(msg: SyncMessage) {
    if (this.conn && this.conn.open) {
      try {
        this.conn.send(msg);
      } catch {
        // ignore send errors
      }
    }
  }

  public broadcastAction(action: GameAction) {
    const msg: SyncMessage = {
      kind: 'action',
      action,
      senderId: this.senderId,
    };
    try {
      this.bc?.postMessage(msg);
    } catch {
      // ignore
    }
    this.sendToPeer(msg);
  }

  public broadcastFullState(state: GameState) {
    const msg: SyncMessage = {
      kind: 'full-state',
      state,
      senderId: this.senderId,
    };
    try {
      this.bc?.postMessage(msg);
    } catch {
      // ignore
    }
    this.sendToPeer(msg);
  }

  public destroy() {
    this.destroyed = true;
    if (this.retryTimer !== null) {
      window.clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    try {
      this.bc?.close();
    } catch {
      /* ignore */
    }
    try {
      this.conn?.close();
    } catch {
      /* ignore */
    }
    try {
      this.peer?.destroy();
    } catch {
      /* ignore */
    }
    this.bc = null;
    this.conn = null;
    this.peer = null;
  }
}
