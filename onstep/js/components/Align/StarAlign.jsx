import React from 'react';

import CustomInput from 'js/components/base/CustomInput.jsx';
import CustomButton from 'js/components/base/CustomButton.jsx';
import CustomFieldset from 'js/components/base/CustomFieldset.jsx';
import CustomSelect from 'js/components/base/CustomSelect.jsx';
import ErrorMessage from 'js/components/base/ErrorMessage.jsx';
import {
    sendCommand,
    getStarList,
    getKnownStarList
} from 'js/api/request.js';
import PromiseWrapper from 'js/utils/PromiseWrapper.js';
import StorageBox from "js/storage/StorageBox.js";
import {
    ASTRONOMY_API
} from 'js/storage/StorageBox.js';
import {
    safeParse
} from 'js/utils/jsonUtils.js';

const {
    useState,
    useEffect
} = React;

const STAR_ALIGN = [''];
const coords = [];
for (let i = 1; i <= 9; i++) {
    STAR_ALIGN.push({
        value: `:A${i}#`,
        text: `${i}`
    });
}

export default function ToggleTracking() {
    const [alignmentError, setAlignmentError] = useState('');
    const [rightAscention, setRightAscention] = useState('');
    const [declination, setDeclination] = useState('');
    const [magnitude, setMagnitude] = useState('');
    const [knownStarList, setKnownStarList] = useState([]);
    const [knownStarDetails, setKnownStarDetails] = useState(undefined);
    const [errorMsg, setErrorMsg] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    //const [scopeRightAscention, setScopeRightAscention] = useState('');
    //const [scopeDeclination, setScopeDeclination] = useState('');

    useEffect(() => {

        const fetchData = async () => {
            const latitude = StorageBox.getItem('latitude') || window?.electron?.config?.latitude;
            const longitude = StorageBox.getItem('longitude') || window?.electron?.config?.longitude;
            if (!latitude || !longitude) {
                setErrorMsg('Missing latitude or longitude');
                return;
            }
            const [err, results] = await PromiseWrapper(getKnownStarList(latitude, longitude));
            if (results) {
                const formattedResults = safeParse(results)?.sort((a, b) => {
                    return (a.name.localeCompare(b.name));
                }).map(star => {
                    return {
                        value: star.name,
                        text: `${star.name} (Mag: ${star.mag}, RA: ${star.ra}, Dec: ${star.dec}`
                    };
                });
                formattedResults.unshift({ value: '', text: 'Pick A Star' });
                setKnownStarList(formattedResults);
                setKnownStarDetails(safeParse(results));
                return;
            }
            setErrorMsg(err);
        };
        fetchData();
    }, []);

    const displayStarRADec = (event) => {
        const targetObj = event?.target;
        if (!targetObj) {
            return;
        }
        const star = targetObj.options[targetObj.selectedIndex].value.trim();
        if (star && star.length > 0) {
            const starCoords = knownStarDetails.find(item => item.name === star);
            if (starCoords) {
                setRightAscention(starCoords.ra);
                setDeclination(starCoords.dec);
                setMagnitude(starCoords.mag);
            }
        }
    };

    const getViewOfStar = (event) => {
        const authCode = btoa(`${electron?.config?.ApplicationID}:${electron?.config?.SecretID}`);
        const latitude = StorageBox.getItem('latitude') || window?.electron?.config?.latitude;
        const longitude = StorageBox.getItem('longitude') || window?.electron?.config?.longitude;
        if (!latitude || !longitude) {
            setAlignmentError('Missing latitude or longitude!');
            return;
        }

        if (!rightAscention || !declination) {
            setAlignmentError('No star selected?');
            return;
        }

        /* TODO fix this to get an image of the star */
        /* TODO fix this to get an image of the star */
        getStarList(authCode, rightAscention, declination, latitude, longitude).then(results => {
            const jsonResults = safeParse(results);
            if (jsonResults) {
                if (jsonResults.data && jsonResults.data.imageUrl) {
                    setImageUrl(jsonResults.data.imageUrl);
                } else {
                    setAlignmentError('Got something');
                }
                console.log(jsonResults);
            } else {
                setAlignmentError('Could not parse json response');
            }
        }).catch(e => {
            setAlignmentError(e);
        });
    };

    const setAlignNumberValue = async (event) => {
        const targetObj = event?.target;
        if (!targetObj) {
            return;
        }
        const cmd = targetObj.options[targetObj.selectedIndex].value.trim();
        if (cmd && cmd.length > 0) {
            const [err, results] = await PromiseWrapper(sendCommand(cmd, true, true));
            if (err || results !== 0) {
                setAlignmentError(err || results);
            } else {
                setAlignmentError('');
            }
        }
    };

    const acceptAlign = async () => {

        const [err, results] = await PromiseWrapper(sendCommand(':A+#', true, true));
        if (err || results !== 0) {
            setAlignmentError(err || results);
        } else {
            setAlignmentError('');
        }
    }

    // 	:AW# - save align
    // 	:Ax# - align x stars
    //  :A+# - accept
    return (
        <CustomFieldset legendtext="Align">
            <CustomSelect id="pick-numberof-stars" name="pick_numberof_stars"
                labelText="Select Number of Stars" options={STAR_ALIGN}
                onSelectChange={setAlignNumberValue} />

            <br />
            <CustomSelect id="pick-star" name="pick_star"
                labelText="Select A Star" options={knownStarList}
                onSelectChange={displayStarRADec} />
            <br />
            <section>Star Position:
                <br />
                <span>RA: {rightAscention}</span>
                <br />
                <span>Dec: {declination}</span>
                <br />
                <span>Magnitude: {magnitude}</span>
            </section>
            {/*<section>Scope Position: 
              <br/>
              <span>RA: {scopeRightAscention}</span>
              <br/>
              <span>Dec: {scopeDeclination}</span> 
            </section>*/}
            <br />

            <CustomButton id="align-star" onButtonClick={acceptAlign}>Accept Star Align</CustomButton>
            {/*{imageUrl && <img src={imageUrl}  alt="Image of a star"/>} 
            
            <CustomButton id="search-coordinates" onButtonClick={getViewOfStar}>Get View</CustomButton>*/}
            <ErrorMessage>{alignmentError}</ErrorMessage>
        </CustomFieldset>
    );
}
