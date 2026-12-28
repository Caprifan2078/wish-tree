import type { Ref } from 'react';
import { NICKNAME_MAX, WISH_MAX } from '../../../../backend/shared/types';

interface WishFieldsProps {
  isRoom: boolean;
  isAdmin: boolean;
  nicknameValue: string;
  text: string;
  length: number;
  over: boolean;
  textareaRef: Ref<HTMLTextAreaElement>;
  onNicknameChange: (value: string) => void;
  onTextChange: (value: string) => void;
}

export function WishFields({
  isRoom, isAdmin, nicknameValue, text, length, over, textareaRef, onNicknameChange, onTextChange,
}: WishFieldsProps) {
  return (
    <>
      <label className="field-label" htmlFor="wish-nickname">
        Никнейм
      </label>
      <input
        id="wish-nickname"
        className={`wish-input ${!isAdmin ? 'is-locked' : ''}`}
        type="text"
        value={nicknameValue}
        readOnly={!isAdmin}
        onChange={(e) => {
          if (!isAdmin) return;
          onNicknameChange(e.target.value);
        }}
        placeholder="Как тебя показать на ёлке"
        maxLength={NICKNAME_MAX}
        autoComplete="nickname"
        spellCheck={false}
      />
      <div className="field-meta">
        <span className="hint">
          {!isAdmin
            ? 'Ник берётся из Discord и не редактируется'
            : isRoom
              ? 'Так тебя увидят гости Каминного зала'
              : 'Так тебя увидят гости ёлки рядом с пожеланием'}
        </span>
        <span className="counter">
          {Array.from(nicknameValue.trim()).length} / {NICKNAME_MAX}
        </span>
      </div>

      <label className="field-label" htmlFor="wish-text">
        {isRoom ? 'Поздравление' : 'Пожелание'}
      </label>
      <textarea
        id="wish-text"
        ref={textareaRef}
        className={`wish-textarea ${over ? 'is-over' : ''}`}
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        rows={6}
        spellCheck
      />
      <div className="field-meta">
        <span className={over ? 'counter over' : 'counter'}>
          {length} / {WISH_MAX}
        </span>
        <span className="hint">До 1000 символов</span>
      </div>
    </>
  );
}
