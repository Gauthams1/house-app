/** One icon on a 16 × 16 grid. Each part is the `d` of one path. */
export interface Drawing {
  /** Drawn with a 1.5 stroke. */
  line?: string;
  /** Filled. */
  solid?: string;
  /** Filled, with holes where the outlines overlap. */
  cut?: string;
}
