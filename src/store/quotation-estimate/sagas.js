/*
 *
 *  sagas
 *
 */

import { call, take, put, race, all } from "redux-saga/effects";

import {
  LOAD_QUOTATION_ESTIMATION_RECORDS_META_DATA,
  LOAD_QUOTATION_ESTIMATION,
  LOAD_QUOTATION_ESTIMATION_CATEGORY,
  CREATE_QUOTATION_ESTIMATION_PARTIES_CATEGORY,
  LOAD_PARTY_VENDOR_QUOTATION_ADDRESS,
  CREATE_PARTY_VENDOR_QUOTATION_ADDRESS,
} from "./constants";

import {
  loadQuotationEstimate,
  loadQuotationEstimateSuccess,
  loadQuotationEstimateError,
  loadQuotationEstimateRecordsMetaDataError,
  loadQuotationEstimateRecordsMetaDataSuccess,
  loadQuotationEstimationCategory,
  loadQuotationEstimationCategorySuccess,
  loadQuotationEstimationCategoryError,
  createQuotationEstimationCategorySuccess,
  createQuotationEstimationCategoryError,
  loadQuotationEstimateAddress,
  loadQuotationEstimateAddressSuccess,
  loadQuotationEstimateAddressError,
  createPartyVendorAddressSuccess,
  createPartyVendorAddressError,
} from "./actions";

import {
  loadQuotationEstimateDetails,
  loadRecordsMetaData,
  createPartiesCategoryDetails,
  loadPartyVendorAddressDetails,
  createPartyVendorAddressDetails,
  loadPartiesCategoryDetails,
} from "./remotes";

function* loadQuotationEstimateSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_QUOTATION_ESTIMATION),
    });

    const { explicitLoad } = load;
    const { quotationList } = explicitLoad || {};
    yield put(loadQuotationEstimate(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(loadQuotationEstimateDetails, quotationList);

        if (result) {
          yield put(loadQuotationEstimateSuccess(result));
        }
      } catch (error) {
        yield put(
          loadQuotationEstimateError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* loadQuotationEstimateAddressSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_PARTY_VENDOR_QUOTATION_ADDRESS),
    });

    const { explicitLoad } = load;
    const { salesInvoiceList } = explicitLoad || {};
    yield put(loadQuotationEstimateAddress(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(
          loadPartyVendorAddressDetails,
          salesInvoiceList
        );

        if (result) {
          yield put(loadQuotationEstimateAddressSuccess(result));
        }
      } catch (error) {
        yield put(
          loadQuotationEstimateAddressError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* createPartyVendorAddressSaga() {
  while (true) {
    const { create } = yield race({
      create: take(CREATE_PARTY_VENDOR_QUOTATION_ADDRESS),
    });

    const { partyAddress } = create || {};

    if (create) {
      try {
        const result = yield call(
          createPartyVendorAddressDetails,
          partyAddress
        );
        if (result) {
          yield put(createPartyVendorAddressSuccess(result.data));
          // console.log(result.data, "result");
        }
      } catch (error) {
        yield put(
          createPartyVendorAddressError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* loadQuotationEstimationCategorySaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_QUOTATION_ESTIMATION_CATEGORY),
    });
    const { explicitLoad } = load;
    const { categoryList } = explicitLoad || {};
    yield put(loadQuotationEstimationCategory(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(loadPartiesCategoryDetails, categoryList);

        if (result) {
          yield put(loadQuotationEstimationCategorySuccess(result));
        }
      } catch (error) {
        yield put(
          loadQuotationEstimationCategoryError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* createPartiesCategorySaga() {
  while (true) {
    const { create } = yield race({
      create: take(CREATE_QUOTATION_ESTIMATION_PARTIES_CATEGORY),
    });
    const { categoryList } = create || {};

    if (create) {
      try {
        const result = yield call(createPartiesCategoryDetails, categoryList);
        if (result) {
          yield put(createQuotationEstimationCategorySuccess(result.data));
          // console.log(result.data, "result");
        }
      } catch (error) {
        yield put(
          createQuotationEstimationCategoryError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* loadQuotationEstimateMetaDataSaga() {
  while (true) {
    // eslint-disable-line no-constant-condition
    yield race({
      metaData: take(LOAD_QUOTATION_ESTIMATION_RECORDS_META_DATA),
    });

    try {
      const state = yield call(loadRecordsMetaData, "getstate", "post");
      const gstPercentage = yield call(loadRecordsMetaData, "getgst", "post");
      const paymentMode = yield call(
        loadRecordsMetaData,
        "getpaymentmode",
        "post"
      );

      // console.log(state, "state");
      let recordsMetaData = {
        gstPercentageOptions:
          (gstPercentage &&
            gstPercentage &&
            gstPercentage.length > 0 &&
            gstPercentage.map((c) =>
              Object.assign(
                {},
                {
                  label: c.gstpercentageName,
                  shortCode: c.shortCode,
                  value: c._id,
                }
              )
            )) ||
          [],
        stateOptions:
          (state &&
            state &&
            state.length > 0 &&
            state.map((c) =>
              Object.assign(
                {},
                {
                  label: c.stateName,
                  shortCode: c.shortCode,
                  value: c._id,
                }
              )
            )) ||
          [],

        paymentModeOptions:
          (paymentMode &&
            paymentMode &&
            paymentMode.length > 0 &&
            paymentMode.map((c) =>
              Object.assign(
                {},
                {
                  label: c.paymentModeName,
                  shortCode: c.shortCode,
                  value: c._id,
                }
              )
            )) ||
          [],
      };

      yield put(loadQuotationEstimateRecordsMetaDataSuccess(recordsMetaData));
    } catch (error) {
      yield put(
        loadQuotationEstimateRecordsMetaDataError(
          (error && error.response && error.response.message) ||
            "Fetch Dropdown Records Failed"
        )
      );
    }
  }
}

export default function* recordsSaga() {
  yield all([
    loadQuotationEstimateSaga(),
    loadQuotationEstimateMetaDataSaga(),
    createPartiesCategorySaga(),
    createPartyVendorAddressSaga(),
    loadQuotationEstimateAddressSaga(),
    loadQuotationEstimationCategorySaga(),
  ]);
}
