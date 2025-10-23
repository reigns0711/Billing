/*
 *
 *  sagas
 *
 */

import { call, take, put, race, all } from "redux-saga/effects";

import {
  LOAD_PURCHASE_RETURN_RECORDS_META_DATA,
  LOAD_PURCHASE_RETURN,
  CREATE_PURCHASE_RETURN,
  UPDATE_PURCHASE_RETURN,
  DELETE_PURCHASE_RETURN,
  LOAD_PURCHASE_RETURN_PARTIES_TRANSACTION,
  LOAD_PURCHASE_RETURN_CATEGORY,
  CREATE_PURCHASE_RETURN_PARTIES_CATEGORY,
  LOAD_PURCHASE_RETURN_DASHBOARD_TRANSACTION,
  LOAD_PURCHASE_RETURN_TOTAL,
  LOAD_TOTAL_RETURN_PAID,
  LOAD_TOTAL_RETURN_UNPAID,
  LOAD_PURCHASE_RETURN_PRINT_RECEIPT,
  LOAD_PURCHASE_IMPORT_RAM_LIST,
  LOAD_PURCHASE_RETURN_PARTY_VENDOR_ADDRESS,
  CREATE_PURCHASE_PARTY_RETURN_VENDOR_ADDRESS,
  LOAD_PURCHASE_RETURN_BARCODE_LIST_UPDATE_LIST,
  LOAD_SCAN_BARCODE_LIST,
  LOAD_PURCHASE_LINK_INVOICES,
  LOAD_DEBIT_NOTE_LIST,
} from "./constants";

import {
  loadPurchaseInvoice,
  loadPurchaseInvoiceSuccess,
  loadPurchaseInvoiceError,
  createPurchaseInvoiceListSuccess,
  createPurchaseInvoiceListError,
  updatePurchaseInvoiceListSuccess,
  updatePurchaseInvoiceListError,
  deletePurchaseInvoiceListSuccess,
  deletePurchaseInvoiceListError,
  loadPurchaseInvoiceRecordsMetaDataError,
  loadPurchaseInvoiceRecordsMetaDataSuccess,
  loadPartiesTransaction,
  loadPartiesTransactionSuccess,
  loadPartiesTransactionError,
  loadPartiesCategory,
  loadPartiesCategorySuccess,
  loadPartiesCategoryError,
  createPartiesCategoryListSuccess,
  createPartiesCategoryListError,
  loadPartyVendorAddress,
  loadPartyVendorAddressSuccess,
  loadPartyVendorAddressError,
  createPartyVendorAddressSuccess,
  createPartyVendorAddressError,
  loadDashboardTransactions,
  loadDashboardTransactionsSuccess,
  loadDashboardTransactionsError,
  loadPurchaseTotal,
  loadPurchaseTotalSuccess,
  loadPurchaseTotalError,
  loadTotalPaid,
  loadTotalPaidSuccess,
  loadTotalPaidError,
  loadTotalUnPaid,
  loadTotalUnPaidSuccess,
  loadTotalUnPaidError,
  loadPurchasePrintReceipt,
  loadPurchasePrintReceiptSuccess,
  loadPurchasePrintReceiptError,
  loadPurchaseImportRamList,
  loadPurchaseImportRamListSuccess,
  loadPurchaseImportRamListError,
  loadPurchaseBarcodeUpdateList,
  loadPurchaseBarcodeUpdateListSuccess,
  loadPurchaseBarcodeUpdateListError,
  loadScanBarcodeList,
  loadScanBarcodeListSuccess,
  loadScanBarcodeListError,
  loadPurchaseLinkInvoices,
  loadPurchaseLinkInvoicesSuccess,
  loadPurchaseLinkInvoicesError,
  loadDebitNoteList,
  loadDebitNoteListSuccess,
  loadDebitNoteListError,
} from "./actions";

import {
  loadPurchaseInvoiceDetails,
  createPurchaseInvoiceDetails,
  updatePurchaseInvoiceDetails,
  deletePurchaseInvoiceDetails,
  loadRecordsMetaData,
  loadPartiesTransactionDetails,
  loadPartiesCategoryDetails,
  createPartiesCategoryDetails,
  loadPartyVendorAddressDetails,
  createPartyVendorAddressDetails,
  loadDashboardTransactionsDetails,
  loadTotalPaidDetails,
  loadTotalUnPaidDetails,
  loadTotalSalesDetails,
  loadPurchasePrintReceiptDetails,
  loadPurchaseImportRamDetails,
  loadPurchaseBarcodeUpdateDetails,
  loadScanBarcodeDetails,
  loadPurchaseLinkInvoicesDetails,
  loadDebitNoteDetails,
} from "./remotes";

function* loadPurchaseInvoiceSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_PURCHASE_RETURN),
    });

    const { explicitLoad } = load;
    const { salesInvoiceList } = explicitLoad || {};
    yield put(loadPurchaseInvoice(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(loadPurchaseInvoiceDetails, salesInvoiceList);
        if (result) {
          yield put(loadPurchaseInvoiceSuccess(result));
        }
      } catch (error) {
        yield put(
          loadPurchaseInvoiceError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* loadPurchaseILinkInvoiceSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_PURCHASE_LINK_INVOICES),
    });

    const { explicitLoad } = load;
    const { salesInvoiceList } = explicitLoad || {};
    yield put(loadPurchaseLinkInvoices(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(
          loadPurchaseLinkInvoicesDetails,
          salesInvoiceList
        );
        if (result) {
          yield put(loadPurchaseLinkInvoicesSuccess(result));
        }
      } catch (error) {
        yield put(
          loadPurchaseLinkInvoicesError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* loadPurchasePrintReceiptSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_PURCHASE_RETURN_PRINT_RECEIPT),
    });

    const { explicitLoad } = load;
    const { purchaseReceipt } = explicitLoad || {};
    yield put(loadPurchasePrintReceipt(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(
          loadPurchasePrintReceiptDetails,
          purchaseReceipt
        );
        if (result) {
          yield put(loadPurchasePrintReceiptSuccess(result));
        }
      } catch (error) {
        yield put(
          loadPurchasePrintReceiptError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}
function* loadPurchaseImportRamListSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_PURCHASE_IMPORT_RAM_LIST),
    });

    const { explicitLoad } = load;
    const { purchaseReceipt } = explicitLoad || {};
    yield put(loadPurchaseImportRamList(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(
          loadPurchaseImportRamDetails,
          purchaseReceipt
        );
        if (result) {
          yield put(loadPurchaseImportRamListSuccess(result));
        }
      } catch (error) {
        yield put(
          loadPurchaseImportRamListError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}
function* loadPurchaseBarcodeUpdateDetailsSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_PURCHASE_RETURN_BARCODE_LIST_UPDATE_LIST),
    });

    const { explicitLoad } = load;
    const { purchaseBarcode } = explicitLoad || {};
    yield put(loadPurchaseBarcodeUpdateList(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(
          loadPurchaseBarcodeUpdateDetails,
          purchaseBarcode
        );
        if (result) {
          yield put(loadPurchaseBarcodeUpdateListSuccess(result));
        }
      } catch (error) {
        yield put(
          loadPurchaseBarcodeUpdateListError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* loadScanBarcodeDetailsSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_SCAN_BARCODE_LIST),
    });

    const { explicitLoad } = load;
    const { purchaseBarcode } = explicitLoad || {};
    yield put(loadScanBarcodeList(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(loadScanBarcodeDetails, purchaseBarcode);
        if (result) {
          yield put(loadScanBarcodeListSuccess(result));
        }
      } catch (error) {
        yield put(
          loadScanBarcodeListError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* loadDebitNoteDetailsSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_DEBIT_NOTE_LIST),
    });

    const { explicitLoad } = load;
    const { salesInvoiceList } = explicitLoad || {};
    yield put(loadDebitNoteList(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(loadDebitNoteDetails, salesInvoiceList);
        if (result) {
          yield put(loadDebitNoteListSuccess(result));
        }
      } catch (error) {
        yield put(
          loadDebitNoteListError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* loadDashboardTransactionsSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_PURCHASE_RETURN_DASHBOARD_TRANSACTION),
    });

    const { explicitLoad } = load;
    const { transactionsList } = explicitLoad || {};
    yield put(loadDashboardTransactions(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(
          loadDashboardTransactionsDetails,
          transactionsList
        );
        if (result) {
          yield put(loadDashboardTransactionsSuccess(result));
        }
      } catch (error) {
        yield put(
          loadDashboardTransactionsError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* loadPurchaseTotalDetailsSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_PURCHASE_RETURN_TOTAL),
    });

    const { explicitLoad } = load;
    const { transactionsList } = explicitLoad || {};
    yield put(loadPurchaseTotal(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(loadTotalSalesDetails, transactionsList);
        if (result) {
          yield put(loadPurchaseTotalSuccess(result));
        }
      } catch (error) {
        yield put(
          loadPurchaseTotalError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* loadTotalPaidSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_TOTAL_RETURN_PAID),
    });

    const { explicitLoad } = load;
    const { transactionsList } = explicitLoad || {};
    yield put(loadTotalPaid(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(loadTotalPaidDetails, transactionsList);
        if (result) {
          yield put(loadTotalPaidSuccess(result));
        }
      } catch (error) {
        yield put(
          loadTotalPaidError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}
function* loadTotalUnPaidSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_TOTAL_RETURN_UNPAID),
    });

    const { explicitLoad } = load;
    const { transactionsList } = explicitLoad || {};
    yield put(loadTotalUnPaid(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(loadTotalUnPaidDetails, transactionsList);
        if (result) {
          yield put(loadTotalUnPaidSuccess(result));
        }
      } catch (error) {
        yield put(
          loadTotalUnPaidError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* loadPartyVendorAddressSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_PURCHASE_RETURN_PARTY_VENDOR_ADDRESS),
    });

    const { explicitLoad } = load;
    const { addressList } = explicitLoad || {};
    yield put(loadPartyVendorAddress(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(loadPartyVendorAddressDetails, addressList);
        if (result) {
          yield put(loadPartyVendorAddressSuccess(result));
        }
      } catch (error) {
        yield put(
          loadPartyVendorAddressError(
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
      create: take(CREATE_PURCHASE_PARTY_RETURN_VENDOR_ADDRESS),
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
          console.log(result.data, "result");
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

function* loadPartiesTransactionSaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_PURCHASE_RETURN_PARTIES_TRANSACTION),
    });

    const { explicitLoad } = load;
    const { salesInvoiceList } = explicitLoad || {};
    yield put(loadPartiesTransaction(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(
          loadPartiesTransactionDetails,
          salesInvoiceList
        );
        if (result) {
          yield put(loadPartiesTransactionSuccess(result));
        }
      } catch (error) {
        yield put(
          loadPartiesTransactionError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* createPartiesSaga() {
  while (true) {
    const { create } = yield race({
      create: take(CREATE_PURCHASE_RETURN),
    });

    const { salesInvoiceList } = create || {};

    if (create) {
      try {
        const result = yield call(
          createPurchaseInvoiceDetails,
          salesInvoiceList
        );
        if (result) {
          yield put(createPurchaseInvoiceListSuccess(result.data));
          console.log(result.data, "result");
        }
      } catch (error) {
        yield put(
          createPurchaseInvoiceListError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* updatePartiesSaga() {
  while (true) {
    const { update } = yield race({
      update: take(UPDATE_PURCHASE_RETURN),
    });
    const { salesInvoiceList } = update || {};

    if (update) {
      try {
        const result = yield call(
          updatePurchaseInvoiceDetails,
          salesInvoiceList
        );
        if (result) {
          yield put(updatePurchaseInvoiceListSuccess(result.data));
          console.log(result.data, "result");
        }
      } catch (error) {
        yield put(
          updatePurchaseInvoiceListError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}
function* deletePartiesSaga() {
  while (true) {
    const { create } = yield race({
      create: take(DELETE_PURCHASE_RETURN),
    });
    const { salesInvoiceList } = create || {};

    if (create) {
      try {
        const result = yield call(
          deletePurchaseInvoiceDetails,
          salesInvoiceList
        );
        if (result) {
          yield put(deletePurchaseInvoiceListSuccess(result.data));
          console.log(result.data, "result");
        }
      } catch (error) {
        yield put(
          deletePurchaseInvoiceListError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* loadPartiesCategorySaga() {
  while (true) {
    const load = yield race({
      explicitLoad: take(LOAD_PURCHASE_RETURN_CATEGORY),
    });
    const { explicitLoad } = load;
    const { categoryList } = explicitLoad || {};
    yield put(loadPartiesCategory(explicitLoad)); // Calling Dropdown API's

    if (explicitLoad) {
      try {
        const result = yield call(loadPartiesCategoryDetails, categoryList);
        if (result) {
          yield put(loadPartiesCategorySuccess(result));
        }
      } catch (error) {
        yield put(
          loadPartiesCategoryError(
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
      create: take(CREATE_PURCHASE_RETURN_PARTIES_CATEGORY),
    });
    const { categoryList } = create || {};

    if (create) {
      try {
        const result = yield call(createPartiesCategoryDetails, categoryList);
        if (result) {
          yield put(createPartiesCategoryListSuccess(result.data));
          console.log(result.data, "result");
        }
      } catch (error) {
        yield put(
          createPartiesCategoryListError(
            (error && error.response && error.response.message) ||
              "Fetch Records Failed"
          )
        );
      }
    }
  }
}

function* loadPurchaseInvoiceMetaDataSaga() {
  while (true) {
    // eslint-disable-line no-constant-condition
    yield race({
      metaData: take(LOAD_PURCHASE_RETURN_RECORDS_META_DATA),
    });

    try {
      const barcode = yield call(loadRecordsMetaData, "getbarcode", "post");
      const state = yield call(loadRecordsMetaData, "getstate", "post");

      let recordsMetaData = {
        barcodeOptions:
          (barcode &&
            barcode &&
            barcode.length > 0 &&
            barcode.map((c) =>
              Object.assign(
                {},
                {
                  label: c.barcodeName,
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
        // currencyOptions:
        //   (currency &&
        //     currency &&
        //     currency.length > 0 &&
        //     currency.map((c) =>
        //       Object.assign(
        //         {},
        //         {
        //           label: c.currencyName,
        //           shortCode: c.shortCode,
        //           value: c._id,
        //         }
        //       )
        //     )) ||
        //   [],
      };

      yield put(loadPurchaseInvoiceRecordsMetaDataSuccess(recordsMetaData));
    } catch (error) {
      yield put(
        loadPurchaseInvoiceRecordsMetaDataError(
          (error && error.response && error.response.message) ||
            "Fetch Dropdown Records Failed"
        )
      );
    }
  }
}

export default function* recordsSaga() {
  yield all([
    loadPurchaseInvoiceSaga(),
    loadDebitNoteDetailsSaga(),
    loadPurchaseILinkInvoiceSaga(),
    loadPurchasePrintReceiptSaga(),
    loadPurchaseImportRamListSaga(),
    loadPurchaseBarcodeUpdateDetailsSaga(),
    loadScanBarcodeDetailsSaga(),
    deletePartiesSaga(),
    updatePartiesSaga(),
    createPartiesSaga(),
    loadPurchaseInvoiceMetaDataSaga(),
    loadPartiesTransactionSaga(),
    createPartiesCategorySaga(),
    createPartyVendorAddressSaga(),
    loadPartyVendorAddressSaga(),
    loadPartiesCategorySaga(),
    loadDashboardTransactionsSaga(),
    loadPurchaseTotalDetailsSaga(),
    loadTotalPaidSaga(),
    loadTotalUnPaidSaga(),
  ]);
}
