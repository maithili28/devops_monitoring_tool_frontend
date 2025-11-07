// Decimal calculation utilities for precise financial arithmetic
const Decimal = {
  add: (a, b) => (parseFloat(a) + parseFloat(b)).toFixed(2),
  subtract: (a, b) => (parseFloat(a) - parseFloat(b)).toFixed(2),
  multiply: (a, b) => (parseFloat(a) * parseFloat(b)).toFixed(2),
  divide: (a, b) => (parseFloat(a) / parseFloat(b)).toFixed(2),
  format: (val) => parseFloat(val || 0).toFixed(2),
};

export default Decimal;
