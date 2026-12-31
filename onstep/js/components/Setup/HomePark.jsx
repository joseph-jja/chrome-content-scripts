import React from 'react';

import CustomButton from 'js/components/base/CustomButton.jsx';
import ErrorMessage from 'js/components/base/ErrorMessage.jsx';
import CustomFieldset from 'js/components/base/CustomFieldset.jsx';
import {
    daisyChainBooleanCommands
} from 'js/utils/commandUtils.js';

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
    const [homeParkErrorMessage, setHomeParkErrorMessage] = useState(null);

    const updateHomeParkState = async (event) => {
        const targetId = event.target.id;
        const commands = [];
        switch (targetId) {
            case 'park-mount':
                setParkEnable(!parkEnable);
                commands.push({
                    command: ':hP#',
                    isBoolean: true,
                    hasResponse: true
                });
                break;
            case 'unpark-mount':
                setUnParkMount(!unParkMount);
                commands.push({
                    command: ':hR#',
                    isBoolean: true,
                    hasResponse: true
                });
                break;
            case 'update-park-mount-position':
                setUpdateParkMountPosition(!updateParkMountPosition);
                commands.push({
                    command: ':hQ#',
                    isBoolean: true,
                    hasResponse: true
                });
                break;
            case 'home-status':
                setHomeStatus(!homeStatus);
                commands.push({
                    command: ':h?#',
                    isBoolean: false,
                    hasResponse: true,
                    terminatorCharacter: '#'
                });
                break;
            case 'move-to-home':
                setMoveToHome(!moveToHome);
                commands.push({
                    command: ':hC#',
                    isBoolean: false,
                    hasResponse: false
                });
                break;
            case 'reset-home-position':
                setResetHomePosition(!resetHomePosition);
                commands.push({
                    command: ':hF#',
                    isBoolean: false,
                    hasResponse: false
                });
                break;
            default:
                setHomeParkErrorMessage('Unknown target ID: ' + targetId);
                break;
        }
        if (commands.length > 0) {
            try {
                commands.push({
                    command: ':h?#',
                    isBoolean: false,
                    hasResponse: true,
                    terminatorCharacter: '#'
                });
                const results = await daisyChainBooleanCommands(commands);
                if (results) {
                    setHomeParkErrorMessage(results);
                }
            }
            catch (error) {
                setHomeParkErrorMessage('Error updating home park state: ' + error.message);
            }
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
            <br />
            <ErrorMessage>{homeParkErrorMessage}</ErrorMessage>
        </CustomFieldset>
    );
}
