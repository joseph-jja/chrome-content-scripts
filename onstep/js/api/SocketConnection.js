import {
    Socket
} from 'node:net';

import DeviceConnection from '#server/api/DeviceConnection.js';

// how long to try reading
const MAX_READ_COUNT = 60;
const READ_SLEEP_DELAY = 10;
const TOTAL_READ_TRY_TIME = MAX_READ_COUNT * READ_SLEEP_DELAY * 1000;

export default class SocketConnection extends DeviceConnection {

    #readLimitMaxCount = 10;
    #readCount = 0;

    #readTimeLimit = 2000;

    constructor() {
        super();
        this.data = [];
    }

    setReadTimeLimit(limit) {
        if (isNaN(limit) || limit <= 0) { 
            return;
        }
        this.#readTimeLimit = limit;
    }

    connect(options) {
        return new Promise((resolve, reject) => {
            const {
                host,
                port
            } = options;
            if (!host || !port) {
                return reject('Invalid host and or port!');
            }
            this.device = new Socket();

            const connectHandler = () => {
                this.connected = true;
                this.off(errorHandler);
                return resolve('Success: 200');
            };

            const errorHandler = err => {
                this.off(connectHandler);
                return reject('ERROR: ' + err?.message ?? 'Unknown');
            };
            
            this.device.connect(port, host, connectHandler);

            this.device.once('error', errorHandler);
        });
    }

    sendRecieveCommand(command, hasResponse = false,
        isBinary = false, terminatorCharacter, maxReadLength) {

        return new Promise((resolve, reject) => {
            this.data = [];
            if (!this.device) {
                return reject('Not connected!');
            }

            console.log(`Command: ${command} Binary: ${isBinary} Has Response: ${hasResponse} Termination Character: ${terminatorCharacter}.`);

            if (hasResponse) {

                let timerId = -1;

                this.#readCount = 0;

                const readDone = () => {
                    this.off(errorHandler);
                    if (timerId > -1) {
                        clearTimeout(timerId);
                    }
                };
                
                const sendHandler = msg => {
                    const results = msg.toString();
                    const readLimitExceeded = this.#readCount > this.#readLimitMaxCount;
                    this.#readCount++;
                    if (results.trim().length === 0) {
                        console.log('No data!');
                        if (readLimitExceeded) {
                            this.emit('readEnd', new Error('Read count limit exceeded!'));
                        }
                        return;
                    }
                    
                    this.data.push(results);
    
                    const cdata = this.data.join('').trim();
    
                    if (isBinary && cdata.length > 0) {
                        readDone();
                        returm resolve(this.data.join(''));
                    } else if (terminatorCharacter && cdata.includes(terminatorCharacter)) {
                        readDone();
                        returm resolve(this.data.join(''));
                    } else if (maxReadLength && Number.isInteger(maxReadLength) && cdata.length >= maxReadLength) {
                        readDone();
                        returm resolve(this.data.join(''));
                    } else if (readLimitExceeded) {
                        readDone();
                        return reject(new Error('Read count limit exceeded!'));
                    }
                };

                const errorHandler = err => {
                    this.off(sendHandler);
                    return reject('ERROR: ' + err?.message ?? 'Unknown');
                };

                this.device.on('data', sendHandler);
                    
                this.device.once('error', errorHandler);

                timerId = setTimeout(() => {
                    readDone();
                    return errorHandler('Timeout exceeded');
                }, this.#readTimeLimit);

                this.device.write(command);
            } else {
                this.device.write(command);
                return resolve('no reply');
            }
        });
    }

    disconnect() {
        return new Promise((resolve, reject) => {
            if (!this.device || !this.isConnected()) {
                return reject('Not connected!');
            }
            this.device.removeAllListeners('error');
            this.device.removeAllListeners('data');
            this.device.end();
            this.connected = false;
            return resolve('Closed');
        });
    }
}
