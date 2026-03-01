// Stub backend — SafeDrive AI is fully client-side.
// This file satisfies imports from config.ts and useActor.ts.
// No actual canister calls are made by this application.

import type { Identity } from "@dfinity/agent";
import type { HttpAgent } from "@icp-sdk/core/agent";

export interface backendInterface {
  ping: () => Promise<string>;
  [key: string]: unknown;
}

export interface CreateActorOptions {
  agentOptions?: {
    identity?: Identity | Promise<Identity>;
    host?: string;
  };
  actorOptions?: {
    agent?: HttpAgent;
  };
}

export class ExternalBlob {
  static fromURL(_url: string): ExternalBlob {
    return new ExternalBlob();
  }
  async getBytes(): Promise<Uint8Array> {
    return new Uint8Array();
  }
  onProgress?: (_progress: number) => void;
}

export function createActor(
  _canisterId: string,
  _uploadFile: (_blob: ExternalBlob) => Promise<Uint8Array>,
  _downloadFile: (_bytes: Uint8Array) => Promise<ExternalBlob>,
  _options?: CreateActorOptions,
): Promise<backendInterface> {
  return Promise.resolve({ ping: () => Promise.resolve("ok") } as backendInterface);
}
