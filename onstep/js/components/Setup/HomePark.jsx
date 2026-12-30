import React from 'react';

import CustomButton from 'js/components/base/CustomButton.jsx';import React from 'react';

import CustomButton from 'js/components/base/CustomButton.jsx';
import ErrorMessage from 'js/components/base/ErrorMessage.jsx';
import CustomFieldset from 'js/components/base/CustomFieldset.jsx';
import {
    daisyChainBooleanCommands
} from 'js/utils/commandUtils.js';
import StorageBox from "js/storage/StorageBox.js";

const {
    useState,
    useEffect
} = React;

/* 
| `:hP#` | `0/1` | Park mount |
| `:hQ#` | `0/1` | Set current position as park |
| `:hR#` | `0/1` | Unpark mount |
| `:h?#` | `hasSense,axis1Offset,axis2Offset#` | Home status. Source comment mentions auto-home, but current code returns 3 fields only. |
| `:hC#` | none | Move to home |
| `:hF#` | none | Reset mount at home/cold-start position |

Repeated `:hC#` requests w
*/
export default function HomePark() {
    const [homeStatus, setHomeStatus] = useState('');
    const [parkEnable, setParkEnable] = useState(false);
    const [updateParkMountPosition, setUpdateParkMountPosition] = useState(false);
    const [moveToHome, setMoveToHome] = useState(false);
    const [resetHomePosition, setResetHomePosition] = useState(false);
    const [unParkMount, setUnParkMount] = useState(false);

    const updateHomeParkState = (event) => {
        const targetId = event.target.id;
        switch (targetId) {
            case 'park-mount':
                setParkEnable(!parkEnable);
                break;
            case 'unpark-mount':
                setUnParkMount(!unParkMount);
                break;
            case 'update-park-mount-position':
                setUpdateParkMountPosition(!updateParkMountPosition);
                break;
            case 'home-status':
                setHomeStatus(!homeStatus);
                break;
            case 'move-to-home':
                setMoveToHome(!moveToHome);
                break;
            case 'reset-home-position':
                setResetHomePosition(!resetHomePosition);
                break;
            default:
                console.warn('Unknown target ID:', targetId);
                break;
        }
    };

    return (
        <CustomFieldset legendtext="Home / Park">
            <CustomButton id="park-mount"
                enabled={parkEnable === 'park-mount'}
                onButtonClick={updateHomeParkState}>
                Park
            </CustomButton>
            <CustomButton id="unpark-mount"
                enabled={unParkMount === 'unpark-mount'}
                onButtonClick={updateHomeParkState}>
                Unpark
            </CustomButton>
            <CustomButton id="update-park-mount-position"
                enabled={updateParkMountPosition === 'update-park-mount-position'}
                onButtonClick={updateHomeParkState}>
                Set Current Position as Park
            </CustomButton>
            <br />
            <CustomButton id="home-status"
                enabled={homeStatus === 'home-status'}
                onButtonClick={updateHomeParkState}>
                Home Status
            </CustomButton>
            <CustomButton id="move-to-home"
                enabled={moveToHome === 'move-to-home'}
                onButtonClick={updateHomeParkState}>
                Move To Home
            </CustomButton>
            <CustomButton id="reset-home-position"
                enabled={resetHomePosition === 'reset-home-position'}
                onButtonClick={updateHomeParkState}>
                Reset Mount Home Position
            </CustomButton>
        </CustomFieldset>
    );
}

import ErrorMessage from 'js/components/base/ErrorMessage.jsx';
import CustomFieldset from 'js/components/base/CustomFieldset.jsx';
import {
    daisyChainBooleanCommands
} from 'js/utils/commandUtils.js';
import StorageBox from "js/storage/StorageBox.js";

const {
    useState,
    useEffect
} = React;


/* 
| `:hP#` | `0/1` | Park mount |
| `:hQ#` | `0/1` | Set current position as park |
| `:hR#` | `0/1` | Unpark mount |
| `:h?#` | `hasSense,axis1Offset,axis2Offset#` | Home status. Source comment mentions auto-home, but current code returns 3 fields only. |
| `:hC#` | none | Move to home |
| `:hF#` | none | Reset mount at home/cold-start position |

Repeated `:hC#` requests w
*/
export default function HomePark() {
    const [homeStatus, setHomeStatus] = useState('');
    const [parkEnable, setParkEnable] = useState(false);
    const [updateParkMountPosition, setUpdateParkMountPosition] = useState(false);
    const [moveToHome, setMoveToHome] = useState(false);
    const [resetHomePosition, setResetHomePosition] = useState(false);
    const [unParkMount, setUnParkMount] = useState(false);

    const updateHomeParkState = (event) => {
        const targetId = event.target.id;
        switch (targetId) {
            case 'park-mount':
                setParkEnable(!parkEnable);
                break;
            case 'unpark-mount':
                setUnParkMount(!unParkMount);
                break;
            case 'update-park-mount-position':
                setUpdateParkMountPosition(!updateParkMountPosition);
                break;
            case 'home-status':
                setHomeStatus(!homeStatus);
                break;
            case 'move-to-home':
                setMoveToHome(!moveToHome);
                break;
            case 'reset-home-position':
                setResetHomePosition(!resetHomePosition);
                break;
            default:
                console.warn('Unknown target ID:', targetId);
                break;
        }
    };
    
    return (
        <CustomFieldset legendtext="Home / Park">
            <CustomButton id="park-mount"
                enabled={parkEnable === 'park-mount'}
                onButtonClick={setParkEnable}>
                Park
            </CustomButton>
            <CustomButton id="unpark-mount"
                enabled={unParkMount === 'unpark-mount'}
                onButtonClick={setUnParkMount}>
                Unpark
            </CustomButton>
            <CustomButton id="update-park-mount-position"
                enabled={updateParkMountPosition === 'update-park-mount-position'}
                onButtonClick={setUpdateParkMountPosition}>
                Set Current Position as Park
            </CustomButton>
            <br />
            <CustomButton id="home-status"
                enabled={homeStatus === 'home-status'}
                onButtonClick={setHomeStatus}>
                Home Status
            </CustomButton>
            <CustomButton id="move-to-home"
                enabled={moveToHome === 'move-to-home'}
                onButtonClick={setMoveToHome}>
                Move To Home
            </CustomButton>
            <CustomButton id="reset-home-position"
                enabled={resetHomePosition === 'reset-home-position'}
                onButtonClick={setResetHomePosition}>
                Reset Mount Home Position
            </CustomButton>
        </CustomFieldset>
    );
}
