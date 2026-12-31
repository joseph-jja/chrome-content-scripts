import React from 'react';

import CustomSelect from 'js/components/base/CustomSelect.jsx';
import CustomButton from 'js/components/base/CustomButton.jsx';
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
import Container from 'js/components/base/Container.jsx';
import CustomInput from 'js/components/base/CustomInput.jsx';
import ErrorMessage from 'js/components/base/ErrorMessage.jsx';

const {
    useSyncExternalStore,
    useEffect,
    useState
} = React;

const ONSTEP_OPTIONS_LIST_NAME = 'onstep_options_list';

const ONSTEP_OPTIONS_ARRAY_STRINGS = [];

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

const getAllOptions = data => {
    return data?.map(item => {
        return {
            value: item?.key,
            text: `${item?.key} | ${item?.data?.description} | ${item?.data?.reply}`
        };
    });
}

export default function AllCommandsList() {
    const [options, setOptions] = useState(null);
    const [filterField, setFilterField] = useState(null);
    const data = useCommandList();

    useEffect(() => {
        setOptions(getAllOptions(data));
    }, [data]);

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
    };

    const setFilterFieldValue = (event) => {
        const value = event?.target?.value;
        setFilterField(value);
        if (ONSTEP_OPTIONS_ARRAY_STRINGS?.length === 0) {
            if (data && Array.isArray(data) && data.length > 0) {
                data.forEach(item => {
                    const description = `${item?.data?.description}`;
                    ONSTEP_OPTIONS_ARRAY_STRINGS.push({
                        value: item?.key,
                        text: `${item?.key} | ${description} | ${item?.data?.reply}`
                    });
                });
            }
        } else {
            if (value.length >= 3) {
                const subset = ONSTEP_OPTIONS_ARRAY_STRINGS.filter(item => item?.text?.includes(value));
                setOptions(subset);
            } else {
                setOptions(getAllOptions(data));
            }
        }
    };

    const clearFilter = () => {
        setFilterField('');
        setOptions(getAllOptions(data));
    };

    return (
        <Container class="wrapper">
            <CustomInput type="text" labelText="Filter" size="40"
                id="filter-field" name="filter_field" inputValue={filterField}
                placeholderText="Filter"
                onInputChange={setFilterFieldValue} />
            <CustomButton id="filter-clear" onButtonClick={clearFilter}>
                Clear
            </CustomButton>
            <br />
            <CustomSelect id="all-options" name="all_options"
                labelText="All Commands" size="10" width="600px"
                options={options}
                onSelectChange={selectionFieldChange}>
            </CustomSelect>
        </Container>
    )
}
