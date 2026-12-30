import React from 'react';

import CustomInput from 'js/components/base/CustomInput.jsx';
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

export default function HomePark() {


    return (
        <CustomFieldset legendtext="Home / Park">
            <CustomButton id="park-mount"
                enabled={parkEnable === 'park-mount'}
                onButtonClick={setParkEnable}>
                Park
            </CustomButton>
            <CustomButton id="unpark-mount"
                enabled={parkEnable === 'unpark-mount'}
                onButtonClick={setParkEnable}>
                Unpark
            </CustomButton>
            <CustomButton id="set-park-mount"
                enabled={trackingToggle === 'set-park-mount'}
                onButtonClick={setTracking}>
                Set Current Position as Park
            </CustomButton>
            <br />
            <CustomButton id="home-status"
                enabled={trackingToggle === 'home-status'}
                onButtonClick={setTracking}>
                Home Status
            </CustomButton>
            <CustomButton id="move-to-home"
                enabled={trackingToggle === 'move-to-home'}
                onButtonClick={setTracking}>
                Move To Home
            </CustomButton>
            <CustomButton id="reset-home-position"
                enabled={trackingToggle === 'reset-home-position'}
                onButtonClick={setTracking}>
                Reset Mount Home Position
            </CustomButton>
        </CustomFieldset>
    );
}
