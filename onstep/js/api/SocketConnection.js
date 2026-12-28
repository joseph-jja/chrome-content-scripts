import {
    Socket
} from 'node:net';

import DeviceConnection from '#server/api/DeviceConnection.js';

export default class SocketConnection extends DeviceConnection {

    #readLimitMaxCount = 10;

    constructor() {
        super(2000);
    }

    connect(options) {
        return new Promise((resolve, reject) => {
            const {
                host,
                port
            } = options || {};
            const portNum = Number(port);
            if (!host || !Number.isInteger(portNum) || portNum <= 0 || portNum > 65535) {
                return reject('Invalid host and or port!');
            }
            if (this.isConnected()) {
                return reject('Already connected!');
            }

            const socket = new Socket();
            this.device = socket;

            const connectHandler = () => {
                socket.off('error', errorHandler);
                this.connected = true;
                return resolve('Success: 200');
            };

            const errorHandler = err => {
                socket.off('connect', connectHandler);
                socket.destroy();
                this.device = undefined;
                this.connected = false;
                return reject(this.formatError(err));
            };

            socket.once('close', () => {
                this.connected = false;
                if (this.device === socket) {
                    this.device = undefined;
                }
            });

            socket.once('error', errorHandler);
            socket.connect(portNum, host, connectHandler);
        });
    }

    sendRecieveCommand(command, hasResponse = true,
        isBinary = false, terminatorCharacter, maxReadLength) {

        return new Promise((resolve, reject) => {
            if (!this.isConnected()) {
                return reject('Not connected!');
            }

            const socket = this.device;
            console.log(`Command: ${command} Binary: ${isBinary} Has Response: ${hasResponse} Termination Character: ${terminatorCharacter}.`);

            if (!hasResponse) {
                socket.write(command, err => {
                    if (err) {
                        return reject(this.formatError(err));
                    }
                    return resolve('no reply');
                });
                return;
            }

            const chunks = [];
            let readCount = 0;
            const validMaxLen = this.parseMaxReadLength(maxReadLength);

            const {
                finishResolve,
                finishReject
            } = this.createCommandHandlers(resolve, reject, () => {
                socket.off('data', sendHandler);
                socket.off('error', errorHandler);
                socket.off('close', closeHandler);
            });

            const sendHandler = msg => {
                const results = msg.toString();
                readCount++;
                const readLimitExceeded = readCount > this.#readLimitMaxCount;

                if (results.trim().length === 0) {
                    console.log('No data!');
                    if (readLimitExceeded) {
                        return finishReject(new Error('Read count limit exceeded!'));
                    }
                    return;
                }

                chunks.push(results);
                const joined = chunks.join('');
                const cdata = joined.trim();

                if (isBinary && cdata.length > 0) {
                    return finishResolve(joined);
                } else if (terminatorCharacter && cdata.includes(terminatorCharacter)) {
                    return finishResolve(joined);
                } else if (validMaxLen > 0 && cdata.length >= validMaxLen) {
                    return finishResolve(joined);
                } else if (!isBinary && !terminatorCharacter && validMaxLen === 0 && cdata.length > 0) {
                    return finishResolve(joined);
                } else if (readLimitExceeded) {
                    return finishReject(new Error('Read count limit exceeded!'));
                }
            };

            const errorHandler = err => finishReject(this.formatError(err));
            const closeHandler = () => finishReject(this.formatError('Connection closed'));

            socket.on('data', sendHandler);
            socket.once('error', errorHandler);
            socket.once('close', closeHandler);

            socket.write(command, err => {
                if (err) {
                    return finishReject(this.formatError(err));
                }
            });
        });
    }

    disconnect() {
        return new Promise((resolve, reject) => {
            if (!this.isConnected()) {
                return reject('Not connected!');
            }
            this.device.removeAllListeners('error');
            this.device.removeAllListeners('data');
            this.device.end();
            this.device = undefined;
            this.connected = false;
            return resolve('Closed');
        });
    }
}
