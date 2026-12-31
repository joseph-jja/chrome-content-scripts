import {
    sendCommand
} from 'js/api/request.js';
import PromiseWrapper from 'js/utils/PromiseWrapper.js';

const sleep = async sleepTime => {
    return new Promise(resolve => {
        setTimeout(() => {
            return resolve();
        }, sleepTime);
    });
};

// useful for commands that will return 0 on success and 1 on error
export async function daisyChainBooleanCommands(commands = []) {

    let i = 0,
        end = commands.length;
    let success = true;
    const response = [];
    while (i < end && success) {
        const {
            command,
            isBoolean,
            hasResponse,
            terminatorCharacter,
            maxReadLength
        } = commands[i];
        const [err, result] = await PromiseWrapper(sendCommand(command, isBoolean,
            hasResponse, terminatorCharacter, maxReadLength));
        if (err) {
            success = false;
            response.push(err);
            console.error('Error sending command: ', err);
        } else {
            response.push(result || '');
        }
        await sleep(50);
        i++;
    }
    return response;
}
