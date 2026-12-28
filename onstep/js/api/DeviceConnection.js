import {
    EventEmitter
} from 'node:events';

export default class DeviceConnection extends EventEmitter {

    constructor(readTimeLimit = 2000) {
        super();
        this.device = undefined;
        this.connected = false;
        this.readTimeLimit = readTimeLimit;
    }

    isConnected() {
        return (this.connected && this.device ? true : false);
    }

    setReadTimeLimit(limit) {
        if (isNaN(limit) || limit <= 0) {
            return;
        }
        this.readTimeLimit = Number(limit);
    }

    parseMaxReadLength(maxReadLength) {
        if (maxReadLength === undefined || maxReadLength === null || maxReadLength === '') {
            return 0;
        }
        const parsed = Number(maxReadLength);
        return Number.isInteger(parsed) && parsed > 0 ? parsed : 0;
    }

    formatError(err) {
        const msg = typeof err === 'string' ? err : (err?.message ?? 'Unknown');
        return `ERROR: ${msg}`;
    }

    createCommandHandlers(resolve, reject, onCleanup) {
        let settled = false;
        let timerId = null;

        const cleanup = () => {
            if (timerId !== null) {
                clearTimeout(timerId);
                timerId = null;
            }
            onCleanup?.();
        };

        const finishReject = reason => {
            if (settled) return;
            settled = true;
            cleanup();
            return reject(reason);
        };

        const finishResolve = value => {
            if (settled) return;
            settled = true;
            cleanup();
            return resolve(value);
        };

        timerId = setTimeout(() => {
            return finishReject(this.formatError('Timeout exceeded'));
        }, this.readTimeLimit);

        return {
            finishResolve,
            finishReject
        };
    }

    connect(options) {
        throw new Error('Child must implement');
    }

    disconnect() {
        throw new Error('Child must implement');
    }

    sendRecieveCommand(command, hasResponse = true,
        isBinary = false, terminatorCharacter, maxReadLength) {
        throw new Error('Child must implement');
    }
}