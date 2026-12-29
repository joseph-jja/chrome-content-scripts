import fs from 'node:fs';

const rawdata = fs.readFileSync('./js/data/commands.json');
const jsonData = JSON.parse(rawdata.toString());

Object.keys(jsonData).forEach(command => {

    const reply = jsonData[command].reply.trim();
    if (reply.endsWith('#')) {
        // ends with #
    } else if (reply.toLowerCase().startsWith('reply: 1') || reply.toLowerCase().startsWith('reply: 0 or 1')) {
        // is boolean reply
    } else if (reply.includes('[none]')) {
        // no reply 
    } else {
        // falls into the other bucket
        console.log('command is ', command, reply);
    }
});
