/*
 *
 *   reducer
 *
 */
import { produce } from "immer";

import {
  LOAD_QUOTATION_ESTIMATION_SUCCESS,
  LOAD_QUOTATION_ESTIMATION_ERROR,
  LOAD_RECORDS_VALID_CACHE,
  LOAD_QUOTATION_ESTIMATION_RECORDS_META_DATA_SUCCESS,
  LOAD_QUOTATION_ESTIMATION_RECORDS_META_DATA_ERROR,
  LOAD_QUOTATION_ESTIMATION_CATEGORY_SUCCESS,
  LOAD_QUOTATION_ESTIMATION_CATEGORY_ERROR,
  CREATE_QUOTATION_ESTIMATION_PARTIES_CATEGORY_SUCCESS,
  CREATE_QUOTATION_ESTIMATION_PARTIES_CATEGORY_ERROR,
  LOAD_PARTY_VENDOR_QUOTATION_ADDRESS_SUCCESS,
  LOAD_PARTY_VENDOR_QUOTATION_ADDRESS_ERROR,
  CREATE_PARTY_VENDOR_QUOTATION_ADDRESS_SUCCESS,
  CREATE_PARTY_VENDOR_QUOTATION_ADDRESS_ERROR,
} from "./constants";

const initialState = {
  quotation_estimation_list: [],
  category_list: [],
  party_address_list: [],
  record: {},
  records: {},
  recordsMetaData: {},
  loading: false,
  error: false,
  success: false,
  lastUpdate: null,
};

const Reducer = (
  state = initialState,
  {
    type,
    quotation_estimation_list,
    party_address_list,
    category_list,
    record,
    recordsMetaData = {},
    error,
    success,
  }
) => {
  return produce(state, (draft) => {
    switch (type) {
      case LOAD_RECORDS_VALID_CACHE:
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_QUOTATION_ESTIMATION_SUCCESS:
        draft.quotation_estimation_list = quotation_estimation_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_PARTY_VENDOR_QUOTATION_ADDRESS_SUCCESS:
        draft.party_address_list = party_address_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case LOAD_QUOTATION_ESTIMATION_CATEGORY_SUCCESS:
        draft.category_list = category_list;
        draft.loading = false;
        draft.error = false;
        draft.success = false;
        break;
      case CREATE_QUOTATION_ESTIMATION_PARTIES_CATEGORY_SUCCESS:
        draft.record = [record].concat(state.record);
        draft.loading = false;
        draft.error = false;
        draft.success = success;
        break;

      case CREATE_PARTY_VENDOR_QUOTATION_ADDRESS_SUCCESS:
        draft.record = [record].concat(state.record);
        draft.loading = false;
        draft.error = false;
        draft.success = success;
        break;
      case LOAD_QUOTATION_ESTIMATION_RECORDS_META_DATA_SUCCESS:
        draft.recordsMetaData = recordsMetaData;
        draft.error = false;
        draft.success = success;
        break;

      case LOAD_QUOTATION_ESTIMATION_ERROR:
      case LOAD_QUOTATION_ESTIMATION_CATEGORY_ERROR:
      case LOAD_PARTY_VENDOR_QUOTATION_ADDRESS_ERROR:
      case CREATE_QUOTATION_ESTIMATION_PARTIES_CATEGORY_ERROR:
      case CREATE_PARTY_VENDOR_QUOTATION_ADDRESS_ERROR:
        draft.loading = false;
        draft.error = error;
        draft.success = false;
        break;

      case LOAD_QUOTATION_ESTIMATION_RECORDS_META_DATA_ERROR:
        draft.error = error;
        draft.success = false;
        break;
      default:
        return state;
    }
  });
};

export default Reducer;
