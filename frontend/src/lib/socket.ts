import { io, Socket } from 'socket.io-client'

let socket: Socket

export const getSocket = (): Socket => {
	if (!socket) {
		socket = io({ path: '/socket.io', withCredentials: true })
	}
	return socket
}

/**
 * Force the shared socket through a fresh handshake so the server re-authenticates
 * it with the current session cookie. Must run after login/logout — otherwise the
 * connection keeps the previous user's identity (presence locks and mutations get
 * attributed to whoever logged in first on this browser).
 * Listeners survive: they are attached to the Socket instance, not the connection.
 */
export const reauthenticateSocket = (): void => {
	if (!socket) {
		return
	}
	socket.disconnect()
	socket.connect()
}
