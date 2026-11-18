export const SUPPORTED_ROOM_ENCRYPTION = "m.megolm.v1.aes-sha2";

export interface EncryptedRoomState {
  currentState: {
    getStateEvents(
      eventType: "m.room.encryption",
      stateKey: ""
    ): { getContent(): { algorithm?: unknown } | null } | null;
  };
}

/**
 * Execute a send callback only after the selected room's current state proves
 * that it uses the Matrix Megolm algorithm supported by this client.
 */
export async function sendOnlyToSupportedEncryptedRoom<T>(
  room: EncryptedRoomState | null,
  send: () => Promise<T>
): Promise<T> {
  if (!room) {
    throw new Error("Cannot send securely: the selected room is not available.");
  }

  const encryptionEvent = room.currentState.getStateEvents(
    "m.room.encryption",
    ""
  );
  if (
    encryptionEvent?.getContent()?.algorithm !== SUPPORTED_ROOM_ENCRYPTION
  ) {
    throw new Error(
      "Message not sent: this room is not verified as end-to-end encrypted."
    );
  }

  return send();
}
