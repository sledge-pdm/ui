import { createMemo, Show, type Accessor, type Component } from 'solid-js';
import { colorMatch, hexToRGBA, hexWithSharpToRGBA, isTransparent, RGBAToHex, transparent, type RGBA } from '../color/RGBA';
import '../styles/ColorBox.css';
import { clsx } from '../utils/clsx';

interface ColorBoxProps {
  class?: string;
  enableUsingSelection?: boolean;
  sizePx?: number;
  color: string | RGBA;
  forceSelectionColor?: string;
  showDisabledBorder?: boolean;
  onClick?: (color: RGBA) => void;
  currentColor?: Accessor<string | RGBA | undefined>;
}

const ColorBox: Component<ColorBoxProps> = (props: ColorBoxProps) => {
  const size = () => props.sizePx || 10;

  const getRgba = (value: string | RGBA): RGBA => {
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (normalized === 'transparent' || normalized === 'none') return transparent;
      if (normalized.startsWith('#')) return hexWithSharpToRGBA(normalized);
      else return hexToRGBA(normalized);
    }
    return value;
  };

  const getHexWithSharp = (value: string | RGBA): string => {
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (normalized === 'transparent' || normalized === 'none') return 'transparent';
      if (value.startsWith('#')) return value;
      else return `#${value}`;
    }
    return RGBAToHex(value, {
      excludeAlpha: true,
      withSharp: true,
    });
  };

  const colorRgba = createMemo<RGBA>(() => getRgba(props.color));
  const isTransparentColor = createMemo<boolean>(() => isTransparent(colorRgba()));
  const colorHexWithSharp = createMemo<string>(() => getHexWithSharp(props.color));
  const currentColorRgba = createMemo<RGBA | undefined>(() => {
    if (!props.currentColor) return undefined;
    const current = props.currentColor();
    return current !== undefined ? getRgba(current) : undefined;
  });

  const isSelected = () => {
    const current = currentColorRgba();
    if (!current) return false;
    if (isTransparent(current) && isTransparentColor()) return true;
    return colorMatch(current, colorRgba());
  };
  const showSelection = () => Boolean(props.enableUsingSelection && isSelected());
  const isWhiteOrNone = () => props.color === 'none' || isTransparentColor() || colorHexWithSharp().toLowerCase() === '#ffffff';

  const borderColor = () => {
    if (props.forceSelectionColor) return props.forceSelectionColor;
    if (showSelection()) return 'var(--color-active)';
    return isWhiteOrNone() || isSelected() ? 'var(--color-on-background)' : 'var(--color-border)';
  };

  const onColorClicked = (color: RGBA) => {
    if (props.onClick) props.onClick(color);
  };

  return (
    <div class={props.class}>
      <div
        class='color-box-outer'
        data-selected={showSelection() ? 'true' : undefined}
        style={{
          width: `${size()}px`,
          height: `${size()}px`,
        }}
        onClick={() => {
          onColorClicked(colorRgba());
        }}
      >
        <div
          class={clsx('color-box-bg', isTransparentColor() && 'color-box-transparent', showSelection() && 'color-box-selected')}
          style={{
            width: `${size()}px`,
            height: `${size()}px`,
            'background-color': isTransparentColor() ? undefined : colorHexWithSharp(),
            border: `1px solid ${borderColor()}`,
          }}
        />

        <Show when={props.showDisabledBorder && !isSelected()}>
          <div class='color-box-disabled-border' />
        </Show>
      </div>
    </div>
  );
};

export default ColorBox;
