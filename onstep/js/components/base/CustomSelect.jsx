import React from 'react';
import CustomOption from './CustomOption';

export default function CustomSelect(props) {

    const {
        id,
        name,
        onSelectChange,
        labelText = '',
        children,
        size,
        options,
        width = 'auto'
    } = props;

    function renderOptions() {
        return options?.map((option) => (
            <CustomOption value={option?.value}>
                {option?.text}
            </CustomOption>
        ));
    }

    return (
        <>
            <label for={name}>{labelText}:&nbsp;</label>
            <select id={id} name={name} size={size}
                onChange={onSelectChange} style={{ width }}>
                {options ? renderOptions() : children}
            </select>
        </>
    );
}