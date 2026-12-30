import fs from 'node:fs';

const rawdata = fs.readFileSync('./js/data/commands.json');
const jsonData = JSON.parse(rawdata.toString());

export const IS_BOOLEAN_COMMAND = 'boolean command';
export const IS_HASHTAG_COMMAND = 'hashtag command';
export const IS_NO_REPLY_COMMAND = 'no reply command';
export const IS_OTHER_COMMAND = 'other command';

export const dumpCommands = cmdType => {

    const toArray = [];

    Object.keys(jsonData).forEach(command => {

        const reply = jsonData[command].reply.trim();
        if (reply.endsWith('#') && cmdType === IS_HASHTAG_COMMAND) {
            toArray.push(command);
            //console.log('command is ', command, reply, cmdType);
        } else if ((reply.toLowerCase().startsWith('reply: 1')
            || reply.toLowerCase().startsWith('reply: 0 or 1'))
            && cmdType === IS_BOOLEAN_COMMAND) {
            toArray.push(command);
            //console.log('command is ', command, reply, cmdType);
        } else if (reply.includes('[none]') && cmdType === IS_NO_REPLY_COMMAND) {
            toArray.push(command);
            //console.log('command is ', command, reply, cmdType);
        } else if (cmdType === IS_OTHER_COMMAND) {
            toArray.push(command);
            console.log('command is ', command, reply, cmdType);
        } else if (cmdType !== IS_HASHTAG_COMMAND &&
            cmdType !== IS_BOOLEAN_COMMAND &&
            cmdType !== IS_NO_REPLY_COMMAND &&
            cmdType !== IS_OTHER_COMMAND) {
            throw new Error(`Invalid command type: ${cmdType}!`);
        }
    });

    console.log(JSON.stringify(toArray));
};

dumpCommands(IS_BOOLEAN_COMMAND);
