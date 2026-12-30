import commands from '#server/data/commands.json' with { type: 'json' };

const COMMANDS_WITH_NO_REPLY = Object.keys(commands).filter(cmd => {
    cmd.isNoReply === true;
});

const checkCommandsWithNoReply = command => {
    const results = COMMANDS_WITH_NO_REPLY.find(item => {
        return command.startsWith(item);
    });
    return (results?.length > 0);
};

export default checkCommandsWithNoReply;
