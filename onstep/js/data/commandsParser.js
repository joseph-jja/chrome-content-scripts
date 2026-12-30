import fs from 'node:fs';

const rawdata = fs.readFileSync('./js/data/commands.json');
const jsonData = JSON.parse(rawdata.toString());

export const IS_BOOLEAN_COMMAND = true;
export const IS_HASHTAG_COMMAND = true; 
export const IS_NO_REPLY_COMMAND = true;
export const IS_OTHER_COMMAND = true;

export const dumpCommands = cmdType => {
    Object.keys(jsonData).forEach(command => {

        const reply = jsonData[command].reply.trim();
        if (reply.endsWith('#')) {
            if (cmdType === IS_HASHTAG_COMMAND) {
                console.log('command is ', command, reply);
            }
        } else if (reply.toLowerCase().startsWith('reply: 1') || reply.toLowerCase().startsWith('reply: 0 or 1')) {
            if (cmdType === IS_BOOLEAN_COMMAND) {
                console.log('command is ', command, reply);
            }
        } else if (reply.includes('[none]')) {
            if (cmdType === IS_NO_REPLY_COMMAND) {
                console.log('command is ', command, reply);
            }
        } else if (cmdType === IS_OTHER_COMMAND) {
            console.log('command is ', command, reply);
        } else {
            throw new Error(`Invalid command type: ${cmdType}!`);
        }
    });
};

dumpCommands(IS_BOOLEAN_COMMAND);
