/** 49000 → "49 000₮" */
export const formatPrice = (mnt: number) => `${String(mnt).replace(/\B(?=(\d{3})+(?!\d))/g, " ")}₮`;
