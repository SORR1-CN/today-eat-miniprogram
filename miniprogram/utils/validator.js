const REQUIRED_FIELDS = [
  'id',
  'name',
  'category',
  'enabled',
  'weight',
  'source',
  'createdAt'
];

const VALID_CATEGORIES = ['meal', 'drink', 'snack'];
const VALID_SOURCES = ['system', 'user'];

/**
 * Check whether a category is supported.
 * @param {string} category Food category.
 * @returns {boolean} Whether the category is valid.
 */
function isValidCategory(category) {
  return VALID_CATEGORIES.indexOf(category) !== -1;
}

/**
 * Check whether a food array contains duplicate IDs.
 * @param {Array<Object>} foods Food items to inspect.
 * @returns {boolean} Whether duplicate IDs exist.
 */
function hasDuplicateIds(foods) {
  if (!Array.isArray(foods)) {
    return false;
  }

  const ids = new Set();

  for (const food of foods) {
    if (!food || typeof food.id !== 'string') {
      continue;
    }

    if (ids.has(food.id)) {
      return true;
    }

    ids.add(food.id);
  }

  return false;
}

/**
 * Validate one food item.
 * @param {Object} food Food item to validate.
 * @returns {{valid: boolean, errors: Array<string>}} Validation result.
 */
function validateFood(food) {
  const errors = [];

  if (!food || typeof food !== 'object') {
    return {
      valid: false,
      errors: ['food must be an object']
    };
  }

  REQUIRED_FIELDS.forEach((field) => {
    if (!Object.prototype.hasOwnProperty.call(food, field)) {
      errors.push(`missing field: ${field}`);
    }
  });

  if (typeof food.id !== 'string' || food.id.trim() === '') {
    errors.push('id must be a non-empty string');
  }

  if (typeof food.name !== 'string' || food.name.trim() === '') {
    errors.push('name must be a non-empty string');
  }

  if (!isValidCategory(food.category)) {
    errors.push(`invalid category: ${food.category}`);
  }

  if (typeof food.enabled !== 'boolean') {
    errors.push('enabled must be boolean');
  }

  if (typeof food.weight !== 'number' || !Number.isFinite(food.weight)) {
    errors.push('weight must be a finite number');
  }

  if (VALID_SOURCES.indexOf(food.source) === -1) {
    errors.push(`invalid source: ${food.source}`);
  }

  if (typeof food.createdAt !== 'string' || Number.isNaN(Date.parse(food.createdAt))) {
    errors.push('createdAt must be a valid ISO 8601 string');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Validate a food collection.
 * @param {Array<Object>} foods Food items to validate.
 * @returns {{valid: boolean, errors: Array<string>}} Validation result.
 */
function validateFoods(foods) {
  if (!Array.isArray(foods) || foods.length === 0) {
    return {
      valid: false,
      errors: ['foods must not be empty']
    };
  }

  const errors = [];

  if (hasDuplicateIds(foods)) {
    errors.push('duplicate id found');
  }

  foods.forEach((food, index) => {
    const result = validateFood(food);
    result.errors.forEach((error) => {
      errors.push(`foods[${index}]: ${error}`);
    });
  });

  return {
    valid: errors.length === 0,
    errors
  };
}

module.exports = {
  REQUIRED_FIELDS,
  VALID_CATEGORIES,
  isValidCategory,
  hasDuplicateIds,
  validateFood,
  validateFoods
};
