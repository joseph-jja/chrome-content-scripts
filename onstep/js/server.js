import fs from 'node:fs';

import {
    app,
    BrowserWindow,
    dialog,
    ipcMain,
    Menu
} from 'electron';
import express from 'express';

import {
    LISTEN_PORT,
    ASTRONOMY_API
} from '#server/config.js';
import {
    safeParse,
    safeStringify
} from '#server/utils/jsonUtils.js';
import getListOfVisibleStars from '#server/utils/getVisibleStars.js';
import * as connection from '#server/routes/connection.js';
import getStarView from '#server/routes/getStarView.js';
import checkHashtagResponse from '#server/data/checkHashtagResponse.js';
import noReplayCommands from '#server/data/noReplayCommands.js';
import zeroOneReply from '#server/data/zeroOneReply.js';

const basedir = process.cwd();

const server = express();

const menu = Menu.buildFromTemplate([{
    label: app.name,
    submenu: [{
        label: 'About',
        click: () => {
            dialog.showMessageBox({
                title: 'About',
                message: 'OnStep/OnStepX desktop control app'
            });
        }
    }, {
        role: 'quit'
    }]
}, {
    label: 'Edit',
    submenu: [{
        role: 'cut'
    },
    {
        role: 'copy'
    },
    {
        role: 'paste'
    }
    ]
}]);
Menu.setApplicationMenu(menu);

const enableDebug = process.argv.includes('--enableDebug');

const createWindow = () => {
    // define the window as a let so we can null it out later
    let win = new BrowserWindow({
        width: 1024,
        height: 768,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: true,
            preload: `${basedir}/js/preload.js`
        }
    });

    win.loadFile(`${basedir}/pages/index.html`);

    win.on('closed', () => {
        win = null;
    });

    if (enableDebug) {
        win.webContents.openDevTools();
    }
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });

});

ipcMain.on('close', () => {
    app.quit();
});

app.on('window-all-closed', async () => {
    await connection.disconnect();
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

server.get('/setup', (req, res) => {
    const commandOption = req.query?.command;
    const connectionOptions = {};
    if (commandOption && commandOption.includes(':')) {
        const [host, port] = commandOption.split(':');
        connectionOptions.host = host;
        connectionOptions.port = port;
        console.log('Will try to use host: ', host, ' and port: ', port);
    } else if (commandOption && commandOption.startsWith('/dev/')) {
        connectionOptions.device = commandOption;
        console.log('Will try to use tty device: ', commandOption);
    }

    connection.connect(connectionOptions).then(resp => {
        console.log('Success to connect');
        res.send('Connected ' + resp);
    }).catch(e => {
        console.log('Failed to connect');
        res.send('Connection failed ' + e);
    });
});

server.get('/command', (req, res) => {

    // client needs to tell us some things
    const command = decodeURIComponent(req.query?.command || '');

    // in the event that these values are not sent
    // we try to look them up in their respective command files
    const isBoolean = safeParse(req.query?.isBoolean) || zeroOneReply(command);
    const hasResponse = safeParse(req.query?.hasResponse) || noReplayCommands(command);
    const terminatorCharacter = req.query?.terminatorCharacter || checkHashtagResponse(command);

    // this gets defaulted in the serialcom module
    const maxReadLength = req.query?.maxReadLength;

    console.log('Command to send: ', command, ' is boolean: ', isBoolean, ' has response: ', hasResponse, ' termination char: ' + terminatorCharacter);

    connection.sendCommand(command, isBoolean,
        hasResponse, terminatorCharacter, maxReadLength).then(resp => {

            console.log('Command sent ', command, ' response: ' + resp);
            res.send('Command response: ' + resp);
        }).catch(e => {
            console.log('Failed to send command');
            res.send('Command failed: ' + e);
        });
});

server.get('/disconnect', async (req, res) => {
    await connection.disconnect();
    res.send('Disconnected!');
});

server.get('/commandsList', (req, res) => {
    fs.createReadStream(`${basedir}/js/data/commands.json`).pipe(res);
});

server.get('/listofknownstars', (req, res) => {
    const latitude = req.query?.latitude;
    const longitude = req.query?.longitude;

    getListOfVisibleStars(latitude, longitude).then(results => {
        res.status(200).send(safeStringify(results));
    }).catch(err => {
        console.error('Error:', err);
        res.status(500).send(err?.message || String(err));
    });
});

server.get('/listofstars', (req, res) => {
    // query params
    const authToken = req.query?.authToken;
    const latitude = req.query?.latitude;
    const longitude = req.query?.longitude;
    const ra = req.query?.ra;
    const dec = req.query?.dec;

    getStarView(ASTRONOMY_API, authToken,
        latitude, longitude, ra, dec).then(async resp => {
            const results = await resp.text();
            res.status(200).send(results);
        }).catch(e => {
            res.status(500).send(e?.message || String(e));
        });
});

server.listen(LISTEN_PORT, () => {
    console.log(`Example app listening on port ${LISTEN_PORT}`);
});
