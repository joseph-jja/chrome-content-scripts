const COMMANDS_WITH_ASTERIC_END_REPLY = [
    ':Gg#',
    ':GgH#',
    ':Gt#',
    ':GtH#',
    ':GA#',
    ':GAH#',
    ':GD#',
    ':GDH#',
    ':GZ#',
    ':GZH#',
    ':GX40#',
    ':GX41#',
    ':Gd#',
    ':GdH#',
    ':Gal#',
    ':GaH#',
    ':Gz#',
    ':GzH#',
    ':GX0B#',
    ':GX0D#',
    ':Gh#',
    ':Go#',
    ':rG#'
];


const checkAsterickResponse = command => {
    const results = COMMANDS_WITH_ASTERIC_END_REPLY.find(item => {
        return command.startsWith(item);
    });
    return (results?.length > 0);
};

export default checkAsterickResponse;