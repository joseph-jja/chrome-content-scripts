import commands from '#server/data/commands.json' with { type: 'json' };

const COMMANDS_WITH_ZERO_OR_ONE_REPLY = Object.keys(commands).filter(cmd => {
    cmd.isBoolean === true;
});

const checkZeroResponse = command => {
    const results = COMMANDS_WITH_ZERO_OR_ONE_REPLY.find(item => {
        return command.startsWith(item);
    });
    return (results?.length > 0);
};

export default checkZeroResponse;
