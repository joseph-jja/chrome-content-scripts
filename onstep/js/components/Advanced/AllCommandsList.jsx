import React from 'react';

import CustomSelect from 'js/components/base/CustomSelect.jsx';
import CustomOption from 'js/components/base/CustomOption.jsx';
import {
    getCommandList
} from 'js/api/request.js';
import StorageBox from "js/storage/StorageBox.js";
import {
    safeParse,
    safeStringify
} from 'js/utils/jsonUtils.js';
import checkHashtagResponse from 'js/data/checkHashtagResponse.js';
import checkCommandsWithNoReply from 'js/data/noReplayCommands.js';
import checkZeroResponse from 'js/data/zeroOneReply.js';

const {
    useSyncExternalStore,
    useEffect,
    useState
} = React;

const ONSTEP_OPTIONS_LIST_NAME = 'onstep_options_list';

function useCommandList() {
    const storageBox = useSyncExternalStore(StorageBox.subscribe, StorageBox.getSnapshot);
    const [data, setData] = useState(null);
    useEffect(() => {
        const apiData = storageBox.get(ONSTEP_OPTIONS_LIST_NAME);
        if (!apiData) {
            getCommandList().then(results => {
                const optionData = safeParse(results);
                const formattedData = Object.keys(optionData).map(key => {
                    return {
                        key: key,
                        data: optionData[key]
                    };
                });
                setData(formattedData);
                storageBox.set(ONSTEP_OPTIONS_LIST_NAME, safeStringify(formattedData));
            }).catch(e => console.error(e));
        } else {
            setData(safeParse(apiData));
        }
    }, []);
    return data;
}

export default function AllCommandsList() {
    const [options, setOptions] = useState(null);
    const data = useCommandList();

    const selectionFieldChange = (event) => {
        const targetObj = event?.target;
        if (!targetObj) {
            return;
        }
        const cmd = targetObj.options[targetObj.selectedIndex].value.trim();
        if (cmd && cmd.length > 0) {
            if (checkZeroResponse(cmd)) {
                console.log('Boolean command: ', cmd);
            } else if (checkHashtagResponse(cmd)) {
                console.log('Hashtag command: ', cmd);
            } else if (checkCommandsWithNoReply(cmd)) {
                console.log('No Reply command: ', cmd);
            } else {
                console.log('Other type of command: ', cmd);
            }
        }
    }

    return (
        <CustomSelect id="all-options" name="all_options"
                labelText="All Commands" size="10"
                onSelectChange={selectionFieldChange}>
                {data?.map((item) => (
                    <CustomOption value={item?.key}>
                        {item?.data?.description}&nbsp;&nbsp;
                        {item?.key}&nbsp;&nbsp;
                        {item?.data?.reply}
                    </CustomOption>
                ))}
            </CustomSelect>
    )
}
