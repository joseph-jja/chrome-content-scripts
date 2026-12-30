import commands from '#server/data/commands.json' with { type: 'json' };

const COMMANDS_WITH_HASHTAG_END_REPLY = Object.keys(commands).filter(cmd => {
    cmd.isHashTag === true;
});
const checkHashtagResponse = command => {
    const results = COMMANDS_WITH_HASHTAG_END_REPLY.find(item => {
        return command.startsWith(item);
    });
    return (results?.length > 0);
};

export default checkHashtagResponse;
