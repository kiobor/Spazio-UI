// Vuoti, i controlli nativi restano grigi nel tema scuro: si disegnano con i token.
// Selezionati tornano nativi, così il segno di spunta resta quello del sistema.
export const emptyCheckbox =
  "[&:not(:checked):not(:indeterminate)]:appearance-none [&:not(:checked):not(:indeterminate)]:border [&:not(:checked):not(:indeterminate)]:border-border-strong [&:not(:checked):not(:indeterminate)]:bg-surface";

// :indeterminate vale anche per un gruppo radio senza scelta, quindi qui conta solo :checked.
export const emptyRadio =
  "[&:not(:checked)]:appearance-none [&:not(:checked)]:border [&:not(:checked)]:border-border-strong [&:not(:checked)]:bg-surface";
