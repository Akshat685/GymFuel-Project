import React from 'react';
import { LuChevronDown } from 'react-icons/lu';
import '../../styles/choice.css';

// The form control stays native for typeahead, validation, touch and assistive technology.
export default function Choice({ icon: Icon, children, ...props }) {
  function handleKeyDown(event) {
    // Let the browser close an open picker before Escape can dismiss its parent dialog.
    if (
      event.key === 'Escape' &&
      (event.target.tagName === 'OPTION' ||
        (CSS.supports('selector(:open)') && event.currentTarget.matches(':open')))
    ) {
      event.stopPropagation();
    }
    props.onKeyDown?.(event);
  }
  return (
    <span className={'choice' + (Icon ? ' with-icon' : '')}>
      {Icon && <Icon aria-hidden size={18} className="choice-symbol" />}
      <select {...props} onKeyDown={handleKeyDown}>
        {children}
      </select>
      <LuChevronDown aria-hidden size={18} className="choice-arrow" />
    </span>
  );
}
