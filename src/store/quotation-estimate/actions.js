/*
 *
 *  actions
 *
 */

import {
  //LOAD_VIDEO_TEAM
  LOAD_QUOTATION_ESTIMATION,
  LOAD_QUOTATION_ESTIMATION_SUCCESS,
  LOAD_QUOTATION_ESTIMATION_ERROR,
  LOAD_PARTY_VENDOR_QUOTATION_ADDRESS,
  LOAD_PARTY_VENDOR_QUOTATION_ADDRESS_SUCCESS,
  LOAD_PARTY_VENDOR_QUOTATION_ADDRESS_ERROR,
  CREATE_PARTY_VENDOR_QUOTATION_ADDRESS,
  CREATE_PARTY_VENDOR_QUOTATION_ADDRESS_SUCCESS,
  CREATE_PARTY_VENDOR_QUOTATION_ADDRESS_ERROR,
  LOAD_QUOTATION_ESTIMATION_RECORDS_META_DATA,
  LOAD_QUOTATION_ESTIMATION_RECORDS_META_DATA_SUCCESS,
  LOAD_QUOTATION_ESTIMATION_RECORDS_META_DATA_ERROR,
  LOAD_QUOTATION_ESTIMATION_CATEGORY,
  LOAD_QUOTATION_ESTIMATION_CATEGORY_SUCCESS,
  LOAD_QUOTATION_ESTIMATION_CATEGORY_ERROR,
  CREATE_QUOTATION_ESTIMATION_PARTIES_CATEGORY,
  CREATE_QUOTATION_ESTIMATION_PARTIES_CATEGORY_SUCCESS,
  CREATE_QUOTATION_ESTIMATION_PARTIES_CATEGORY_ERROR,
} from "./constants";

// load parties
export function loadQuotationEstimate(quotationList) {
  return {
    type: LOAD_QUOTATION_ESTIMATION,
    quotationList,
  };
}

export function loadQuotationEstimateSuccess(
  quotation_estimation_list,
  success
) {
  return {
    type: LOAD_QUOTATION_ESTIMATION_SUCCESS,
    quotation_estimation_list,
    success,
  };
}

export function loadQuotationEstimateError(error) {
  return {
    type: LOAD_QUOTATION_ESTIMATION_ERROR,
    error,
  };
}

// load pary address
export function loadQuotationEstimateAddress(quotationList) {
  return {
    type: LOAD_PARTY_VENDOR_QUOTATION_ADDRESS,
    quotationList,
  };
}

export function loadQuotationEstimateAddressSuccess(
  party_address_list,
  success
) {
  return {
    type: LOAD_PARTY_VENDOR_QUOTATION_ADDRESS_SUCCESS,
    party_address_list,
    success,
  };
}

export function loadQuotationEstimateAddressError(error) {
  return {
    type: LOAD_PARTY_VENDOR_QUOTATION_ADDRESS_ERROR,
    error,
  };
}

// Category

export function loadQuotationEstimationCategory(categoryList) {
  return {
    type: LOAD_QUOTATION_ESTIMATION_CATEGORY,
    categoryList,
  };
}

export function loadQuotationEstimationCategorySuccess(category_list, success) {
  return {
    type: LOAD_QUOTATION_ESTIMATION_CATEGORY_SUCCESS,
    category_list,
    success,
  };
}

export function loadQuotationEstimationCategoryError(error) {
  return {
    type: LOAD_QUOTATION_ESTIMATION_CATEGORY_ERROR,
    error,
  };
}

//category list
export function createQuotationEstimationCategory(categoryList) {
  return {
    type: CREATE_QUOTATION_ESTIMATION_PARTIES_CATEGORY,
    categoryList,
  };
}

export function createQuotationEstimationCategorySuccess(
  categoryList,
  success
) {
  return {
    type: CREATE_QUOTATION_ESTIMATION_PARTIES_CATEGORY_SUCCESS,
    categoryList,
    success,
  };
}

export function createQuotationEstimationCategoryError(error) {
  return {
    type: CREATE_QUOTATION_ESTIMATION_PARTIES_CATEGORY_ERROR,
    error,
  };
}

// party address create
export function createPartyVendorAddress(partyAddress) {
  return {
    type: CREATE_PARTY_VENDOR_QUOTATION_ADDRESS,
    partyAddress,
  };
}

export function createPartyVendorAddressSuccess(partyAddress, success) {
  return {
    type: CREATE_PARTY_VENDOR_QUOTATION_ADDRESS_SUCCESS,
    partyAddress,
    success,
  };
}

export function createPartyVendorAddressError(error) {
  return {
    type: CREATE_PARTY_VENDOR_QUOTATION_ADDRESS_ERROR,
    error,
  };
}

export function loadQuotationEstimateRecordsMetaData() {
  return {
    type: LOAD_QUOTATION_ESTIMATION_RECORDS_META_DATA,
  };
}

/**
 *
 * @param {object} recordsMetaData
 * @returns
 */
export function loadQuotationEstimateRecordsMetaDataSuccess(recordsMetaData) {
  return {
    type: LOAD_QUOTATION_ESTIMATION_RECORDS_META_DATA_SUCCESS,
    recordsMetaData,
  };
}

/**
 *
 * @param {string} error
 * @returns
 */
export function loadQuotationEstimateRecordsMetaDataError(error) {
  return {
    type: LOAD_QUOTATION_ESTIMATION_RECORDS_META_DATA_ERROR,
    error,
  };
}

const actions = {
  loadQuotationEstimate,
  loadQuotationEstimateSuccess,
  loadQuotationEstimateError,

  loadQuotationEstimateAddress,
  loadQuotationEstimateAddressSuccess,
  loadQuotationEstimateAddressError,

  loadQuotationEstimationCategory,
  loadQuotationEstimationCategorySuccess,
  loadQuotationEstimationCategoryError,

  createQuotationEstimationCategory,
  createQuotationEstimationCategorySuccess,
  createQuotationEstimationCategoryError,

  createPartyVendorAddress,
  createPartyVendorAddressSuccess,
  createPartyVendorAddressError,

  loadQuotationEstimateRecordsMetaData,
  loadQuotationEstimateRecordsMetaDataSuccess,
  loadQuotationEstimateRecordsMetaDataError,
};

export default actions;
