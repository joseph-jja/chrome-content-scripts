import SerialPort from '#server/api/SerialPort.js';
import SocketConnection from '#server/api/SocketConnection.js';

let connection = null;

export async function connect(options = {}) {

    if (connection?.isConnected()) {
        return Promise.reject('Already connected!');
    }

    if (options.host && options.port) {
        connection = new SocketConnection();
        return connection.connect({
            host: options.host,
            port: options.port
        }).catch(err => {
            connection = null;
            return Promise.reject(err);
        });
    } else if (options.device) {
        connection = new SerialPort();
        return connection.connect({
            usbDevice: options.device
        }).catch(err => {
            connection = null;
            return Promise.reject(err);
        });
    }
    return Promise.reject('Connection failed because of invalid connection options!');
}

export async function sendCommand(command, isBoolean, hasResponse, terminatorCharacter, maxReadLength) {

    if (connection?.isConnected() && command && command.startsWith(':') && command.endsWith('#')) {

        const terminatorChar = (terminatorCharacter && terminatorCharacter !== 'undefined')
            ? decodeURIComponent(terminatorCharacter)
            : undefined;

        const shouldExpectResponse = hasResponse !== undefined
            ? Boolean(hasResponse)
            : true;

        return connection.sendRecieveCommand(command, shouldExpectResponse,
            Boolean(isBoolean), terminatorChar, maxReadLength);
    }
    return Promise.reject('Not connected or invalid command!');
}

export async function disconnect() {

    if (connection?.isConnected()) {
        try {
            return await connection.disconnect();
        } finally {
            connection = null;
        }
    }
    connection = null;
    return 'Not connected';
}
