import { splitRows } from './rows';

describe('splitRows', () => {
  it('should keep the order and balance the rows', () => {
    expect(splitRows(6, 4)).toEqual([
      [0, 1, 2],
      [3, 4, 5],
    ]);
    expect(splitRows(7, 4).map((row) => row.length)).toEqual([4, 3]);
    expect(splitRows(9, 4).map((row) => row.length)).toEqual([3, 3, 3]);
    expect(splitRows(5, 2).map((row) => row.length)).toEqual([2, 2, 1]);
    expect(splitRows(5, 2).flat()).toEqual([0, 1, 2, 3, 4]);
    expect(splitRows(1, 4)).toEqual([[0]]);
  });
});
