// Returns an error message, or '' if the details are valid.
// Letters in any language; single spaces, hyphens, apostrophes or dots between parts
const NAME = /^(?=.{2,50}$)\p{L}[\p{L}\p{M}]*(?:(?:\. |[ '’.-])\p{L}[\p{L}\p{M}]*)*\.?$/u;
// name@domain.tld, with no doubled or leading/trailing dots
const EMAIL = /^(?=.{1,150}$)[A-Za-z0-9_%+-]+(\.[A-Za-z0-9_%+-]+)*@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

function validateDetails({ firstName, lastName, email, phone, address }) {
  const place = String(address).trim();
  if (!place || place.length > 255) return 'Address is required (up to 255 characters)';
  if (!NAME.test(String(firstName).trim())) return 'First name must be 2-50 letters';
  if (!NAME.test(String(lastName).trim())) return 'Last name must be 2-50 letters';
  if (!EMAIL.test(String(email).trim())) return 'Invalid email address';

  return phoneError(phone) || '';
}

// 8 to 15 digits, optional leading +, spaces or dashes allowed
function phoneError(phone) {
  const number = String(phone).trim();
  const digits = number.replace(/\D/g, '');
  if (!/^\+?\d+([ -]\d+)*$/.test(number) || digits.length < 8 || digits.length > 15) {
    return 'Phone number must have 8-15 digits (a leading +, spaces and dashes are allowed)';
  }
  return '';
}

module.exports = validateDetails;
module.exports.EMAIL = EMAIL;
module.exports.phoneError = phoneError;
