import DeviceConnection from '#server/api/DeviceConnection.js';

// so node modules can only use require
import {
    createRequire
} from 'module';
const require = createRequire(import.meta.url);

const basedir = process.cwd();
const serialcom = require(`${basedir}/serialcom/build/Release/serialcom.node`);

const TIMEOUT = 1500;

export default class SerialPort extends DeviceConnection {

    #readTimeLimit = TIMEOUT;

    constructor() {
        super();
    }

    setReadTimeLimit(limit) {
        if (isNaN(limit) || limit <= 0) {
            return;
        }
        this.#readTimeLimit = Number(limit);
    }

    connect(options = {}) {
        return new Promise((resolve, reject) => {
            const {
                usbDevice,
                baudRate = '9600'
            } = options;
            if (!usbDevice) {
                return reject('Invalid tty device!');
            }

            if (this.device || this.isConnected()) {
                return reject('Already connected!');
            }

            // sync code
            this.device = serialcom;
            const openResponseCode = this.device.open(usbDevice, baudRate);
            if (+openResponseCode === 0) {
                this.connected = true;
                return resolve('Success: ' + openResponseCode);
            } else {
                this.device = undefined;
                return reject('ERROR: ' + openResponseCode);
            }
        });
    }

    sendRecieveCommand(command, hasResponse = true,
        isBinary = false, terminatorCharacter, maxReadLength) {

        //console.log('What did we get? ', hasResponse, 'boolean? ', isBinary ? 'yes' : 'no', 'Termination character? ', terminatorCharacter, 'Maximum read length? ', maxReadLength);

        return new Promise((resolve, reject) => {

            if (!this.device || !this.isConnected()) {
                return reject('Not connected!');
            }

            const parsedMaxLen = (maxReadLength !== undefined && maxReadLength !== null && maxReadLength !== '')
                ? Number(maxReadLength)
                : NaN;
            const validMaxLen = Number.isInteger(parsedMaxLen) && parsedMaxLen > 0 ? parsedMaxLen : 0;

            const writtenByteCount = this.device.write(command);
            if (writtenByteCount <= 0) {
                return reject(writtenByteCount);
            }

            // no response necessary
            if (!hasResponse) {
                // return how much data was written out
                return resolve('no reply');
            }

            let settled = false;
            const timerId = setTimeout(() => {
                if (settled) return;
                settled = true;
                return reject('ERROR: Timeout exceeded');
            }, this.#readTimeLimit);

            const finishResolve = data => {
                if (settled) return;
                settled = true;
                clearTimeout(timerId);
                if (!data || data.length === 0) {
                    return reject('ERROR: Timeout exceeded');
                }
                return resolve(data);
            };

            const finishReject = err => {
                if (settled) return;
                settled = true;
                clearTimeout(timerId);
                return reject(err);
            };

            try {
                let data;
                if (isBinary) {
                    data = this.device.read(true);
                } else if (terminatorCharacter) {
                    data = validMaxLen
                        ? this.device.read(false, terminatorCharacter, validMaxLen)
                        : this.device.read(false, terminatorCharacter);
                } else if (validMaxLen) {
                    data = this.device.read(false, undefined, validMaxLen);
                } else {
                    data = this.device.read(false);
                }
                return finishResolve(data);
            } catch (e) {
                return finishReject(e);
            }
        });
    }

    disconnect() {
        return new Promise((resolve, reject) => {
            if (!this.device || !this.isConnected()) {
                return reject('Not connected!');
            }
            const closeCode = this.device.close();
            this.device = undefined;
            this.connected = false;
            if (closeCode < 0) {
                return reject('ERROR: ' + closeCode);
            }
            return resolve('Closed');
        });
    }
}