import React from 'react';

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
