// run this when the commands.json is changed
import fs from 'node:fs';

const rawdata = fs.readFileSync('./js/data/commands.json');
const jsonData = JSON.parse(rawdata.toString());

export const IS_BOOLEAN_COMMAND = 'boolean command';
export const IS_HASHTAG_COMMAND = 'hashtag command';
export const IS_NO_REPLY_COMMAND = 'no reply command';
export const IS_OTHER_COMMAND = 'other command';

export const dumpCommands = cmdType => {

    const results = [];

    Object.keys(jsonData).forEach(command => {

        const reply = jsonData[command].reply.trim();
        if (reply.endsWith('#')) {
            if (cmdType === IS_HASHTAG_COMMAND) {
                results.push(command);
                jsonData[command].isHashTag = true;
                //console.log('command is ', command, reply, cmdType);
            }
        } else if (reply.toLowerCase().startsWith('reply: 1')
            || reply.toLowerCase().startsWith('reply: 0 or 1')) {

            if (cmdType === IS_BOOLEAN_COMMAND) {
                results.push(command);
                jsonData[command].isBoolean = true;
                //console.log('command is ', command, reply, cmdType);
            }
        } else if (reply.includes('[none]')) {
            if (cmdType === IS_NO_REPLY_COMMAND) {
                results.push(command);
                jsonData[command].isNoReply = true;
                //console.log('command is ', command, reply, cmdType);
            }
        } else {
            results.push(command);
            jsonData[command].isOther = true;
            //console.log('command is ', command, reply, cmdType);
        }
    });

    return results;
};

const searchItems = ['n', 'MM/DD/YY', 'HH:MM',
    'sDD*MM', 's.s', 'deg1', 'sDD',
    'name', 'sHH', 'DDD*M', 'text'];
export const isRegExpCommands = () => {

    Object.keys(jsonData).forEach(command => {
        searchItems.forEach(searchItem => {
            if (command.includes(searchItem)) {
                jsonData[command].isRegExp = true;
            }
        });
    });
};
isRegExpCommands();
dumpCommands(IS_BOOLEAN_COMMAND);
dumpCommands(IS_HASHTAG_COMMAND);
dumpCommands(IS_NO_REPLY_COMMAND);
dumpCommands(IS_OTHER_COMMAND);
fs.writeFileSync('dumpCommands.json', JSON.stringify(jsonData));


