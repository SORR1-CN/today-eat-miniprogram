/**
 * Return one random item from an array.
 * @param {Array<*>} array Source array.
 * @returns {*} A random item, or null for an empty input.
 */
function randomOne(array) {
  if (!Array.isArray(array) || array.length === 0) {
    return null;
  }

  const index = Math.floor(Math.random() * array.length);
  return array[index];
}

/**
 * Return one random item from a category array.
 * @param {Array<Object>} array Available food items for one category.
 * @returns {Object|null} A random food item, or null for an empty input.
 */
function randomByCategory(array) {
  return randomOne(array);
}

/**
 * Return one random meal, drink, and snack as a combo.
 * @param {{meals: Array<Object>, drinks: Array<Object>, snacks: Array<Object>}} foods Category arrays.
 * @returns {{meal: Object, drink: Object, snack: Object}|null} A random combo, or null when a category is empty.
 */
function randomCombo({ meals, drinks, snacks } = {}) {
  const result = {
    meal: randomByCategory(meals),
    drink: randomByCategory(drinks),
    snack: randomByCategory(snacks)
  };

  if (!result.meal || !result.drink || !result.snack) {
    return null;
  }

  return result;
}

module.exports = {
  randomOne,
  randomCombo,
  randomByCategory
};
