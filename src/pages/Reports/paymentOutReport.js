/* eslint eqeqeq: "off" */
import React, { useEffect, useState } from "react";
import MetaTags from "react-meta-tags";
import PropTypes from "prop-types";
import {
  Col,
  Row,
  Skeleton,
  Table,
  Select,
  AutoComplete,
  Input,
  Spin,
  Typography,
  // Button,
} from "antd";
import "./index.css";
import { DownloadOutlined,CloseOutlined} from "@ant-design/icons";
// import { useHistory } from "react-router";
import { BiCalendar } from "react-icons/bi";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import { isEmpty } from "lodash";
import useMedia from "use-media-antd-query";
import DatePicker from "react-datepicker";
import api from "../../helpers";
import {
  loadPartyAccountList,
  loadPaymentInListRecordsMetaData,
} from "../../store/payment-in/actions";
import { loadVendor } from "../../store/vendor/actions";
import { loadPaymentOutReportList } from "../../store/payment-out/actions";

const PaymentOutReport = (props) => {
  const dispatch = useDispatch();

  //organisation id from login response
  const userValues = localStorage.getItem("authData");

  const userNameDetails = JSON.parse(userValues);

  const organizationId =
    !isEmpty(userNameDetails) &&
    userNameDetails.user &&
    userNameDetails.user.organizations.length > 0
      ? userNameDetails.user.organizations[0].organizationId
      : "";

  //   const startOfMonth = moment().startOf("month").format("YYYY-MM-DD");
  //   const endOfMonth = moment().endOf("month").format("YYYY-MM-DD");
  const media = useMedia();

  const stockGetPayload = {
    organizationId: organizationId,
    page: 1,
    limit: 10,
  };

  //initial state values
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [vendorList, setVendorList] = useState([]);
  const [paymentMode, setPaymentMode] = useState([]);
  const [accountList, setAccountList] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [downloadLoading, setDownloadLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
      setLoading(false);
    }, 2000);
    dispatch(loadPaymentOutReportList(stockGetPayload));
    dispatch(
      loadVendor({
        organizationId: organizationId,
      })
    );
    dispatch(loadPaymentInListRecordsMetaData());
    dispatch(
      loadPartyAccountList({
        organizationId: organizationId,
      })
    );

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // reducer state
  const { recordsMetaData = {}, party_account_list = [] } = useSelector(
    (state) => state.PaymentIn
  );
  const { payment_out_report = {} } = useSelector((state) => state.PaymentOut);
  const { vendor_list = {} } = useSelector((state) => state.Vendor);

  const vendorOptions =
    vendor_list && vendor_list.length > 0
      ? vendor_list.map((data) => {
          return { value: data._id, label: data.vendorName };
        })
      : [];
  const partyAccountOptions =
    party_account_list && party_account_list.length > 0
      ? party_account_list.map((data) => {
          return {
            accountName: data.accountName,
            openingBalance: data.openingBalance,
            asOfDate: data.asOfDate,
            accountNumber: data.accountNumber,
            bankName: data.bankName,
            bankBranch: data.bankBranch,
            ifscCode: data.ifscCode,
            accountHolderName: data.accountHolderName,
            upiId: data.upiId,
            label: data.accountHolderName,
            value: data._id,
          };
        })
      : [];

  //filters
  const [pageValue, setPageValue] = useState("");
  const [filteredValues, setFilteredValues] = useState("");

  const applyFilters = () => {
    var fromDateFilter = fromDate ? moment(fromDate).format("YYYY-MM-DD") : "";
    var toDateFilter = toDate ? moment(toDate).format("YYYY-MM-DD") : "";
    var partyId =
      !isEmpty(vendorList) || vendorList.length !== 0 ? vendorList : "";
    var paymentFilter =
      !isEmpty(paymentMode) || paymentMode.length !== 0 ? paymentMode : "";
    var accountFilter =
      !isEmpty(accountList) || accountList.length !== 0 ? accountList : "";

    let searchValue = {};
    searchValue.page = pageValue ? pageValue : 1;
    searchValue.limit = 10;
    searchValue.organizationId = organizationId;

    if (fromDateFilter) {
      searchValue.fromDate = fromDateFilter;
    }
    if (toDateFilter) {
      searchValue.toDate = toDateFilter;
    }
    if (partyId) {
      searchValue.vendorId = partyId;
    }
    if (paymentFilter) {
      searchValue.paymentModeId = paymentFilter;
    }
    if (accountFilter) {
      searchValue.accountId = accountFilter;
    }

    const searchFilterValues = Object.keys(searchValue).forEach(
      (data) => !searchValue[data] && delete searchValue[data]
    );
    console.log(searchFilterValues, "searchFilterValues");
    setFilteredValues(searchValue);
    dispatch(loadPaymentOutReportList(searchValue));
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  const resetFilters = () => {
    setFromDate("");
    setToDate("");
    setVendorList([]);
    setAccountList([]);
    setPaymentMode([]);
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
    setFilteredValues({
      page: pageValue,
      limit: 10,
      organizationId: organizationId,
    });
    dispatch(
      loadPaymentOutReportList({
        organizationId: organizationId,
        page: pageValue ? pageValue : 1,
        limit: 10,
      })
    );
  };
  //header columns
  const HeaderData = [
    {
      key: "createdAt",
      title: <p className="header-purchase-invoice font-semibold">Date</p>,
      dataIndex: "createdAt",
      width: 120,
      // fixed: "left",
      sorter: (a, b) => a.createdAt.length - b.createdAt.length,
    },
    {
      key: "paymentNo",
      title: (
        <p className="header-purchase-invoice font-semibold">Payment No</p>
      ),
      dataIndex: "paymentNo",
      width: 150,
    },
    {
      key: "vendorName",
      title: (
        <p className="header-purchase-invoice font-semibold">Vendor Name</p>
      ),
      dataIndex: "vendorName",
      width: 150,
    },
    {
      key: "paymentModeName",
      title: (
        <p className="header-purchase-invoice font-semibold">Payment Mode</p>
      ),
      dataIndex: "paymentModeName",
      width: 150,
    },
    {
      key: "accountName",
      title: <p className="header-purchase-invoice font-semibold">Account</p>,
      dataIndex: "accountName",
      width: 210,
    },
    {
      key: "enterPaymentAmount",
      title: <p className="header-purchase-invoice font-semibold">Amount</p>,
      dataIndex: "enterPaymentAmount",
      width: 140,
    },
  ];

  const [paymentOutRows, setPaymentOutRows] = useState([
    {
      key: "",
      _id: "",
      accountName: "",
      enterPaymentAmount: "",
      notes: "",
      vendorId: "",
      paymentDate: "",
      paymentModeId: "",
      paymentModeName: "",
      paymentNo: "",
      vendorName: "",
      createdAt: "",
    },
  ]);

  const paymentOutDataTable =
    !isEmpty(payment_out_report) && payment_out_report.data.length > 0
      ? payment_out_report.data.map((data, index) => {
          return {
            key: index + 1,
            discountAmount: data.discountAmount,
            accountName: (
              <div className="">
                <p>
                  {data.accountDetails !== null
                    ? data.accountDetails.accountHolderName
                    : "--"}
                </p>
                <p
                  className="mt-1 capitalize"
                  style={{
                    fontFamily: "Poppins",
                  }}
                >
                  {data.accountDetails &&
                  data.accountDetails.accountName !== undefined &&
                  data.accountDetails.accountNumber !== undefined
                    ? "(" + data.accountDetails.accountName + " - "
                    : data.accountDetails &&
                      data.accountDetails.accountName !== undefined &&
                      data.accountDetails.accountNumber === undefined
                    ? data.accountDetails.accountName
                    : ""}{" "}
                  {data.accountDetails
                    ? data.accountDetails.accountNumber + ")"
                    : ""}
                </p>
              </div>
            ),
            enterPaymentAmount: data.enterPaymentAmount,
            notes: data.notes,
            vendorId: data.vendorId,
            paymentDate: data.paymentDate
              ? moment(data.paymentDate).format("DD-MM-YYYY")
              : "--",
            paymentModeId: data.paymentModeId,
            paymentModeName: data.paymentModeName,
            paymentNo: data.paymentNo,
            createdAt: data.createdAt
              ? moment(data.createdAt).format("DD-MM-YYYY")
              : "",
            vendorName: data.vendorName,
            _id: data._id,
            status: data.status,
          };
        })
      : [];

  useEffect(() => {
    if (paymentOutDataTable && paymentOutDataTable.length > 0) {
      setPaymentOutRows(paymentOutDataTable);
    } else {
      setPaymentOutRows([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payment_out_report]);

  //paginations
  const handlePagination = (page, pageSize) => {
    const filter = {
      page: page,
      limit: pageSize,
      organizationId: organizationId,
      vendorId: filteredValues ? filteredValues.vendorId : "",
      paymentModeId: filteredValues ? filteredValues.paymentModeId : "",
      accountId: filteredValues ? filteredValues.accountId : "",
      fromDate: filteredValues ? filteredValues.fromDate : "",
      toDate: filteredValues ? filteredValues.toDate : "",
    };
    const searchFilterValues = Object.keys(filter).forEach(
      (data) => !filter[data] && delete filter[data]
    );
    console.log(searchFilterValues, "searchFilterValues");
    setPageValue(page);
    dispatch(loadPaymentOutReportList(filter));
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  //search , print and download
  const [search, setSearch] = useState("");

  const handleSearch = (event) => {
    const filteredRows = paymentOutDataTable
      .filter((row) =>
        row.vendorName.toLowerCase().includes(event.target.value.toLowerCase())
      )
      .filter((item, index, self) => self.indexOf(item) === index); // Remove duplicates

    setSearch(event.target.value);
    setPaymentOutRows(filteredRows);
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  //Download functionality

  //Download functionality
  const downloadFile = ({ data, fileName, fileType }) => {
    const blob = new Blob([data], { type: fileType });

    const a = document.createElement("a");
    a.download = fileName;
    a.href = window.URL.createObjectURL(blob);
    const clickEvt = new MouseEvent("click", {
      view: window,
      bubbles: true,
      cancelable: true,
    });
    a.dispatchEvent(clickEvt);
    a.remove();
  };

  const handleDownloadPDF = () => {
    setDownloadLoading(true);
    var fromDateFilter = fromDate ? moment(fromDate).format("YYYY-MM-DD") : "";
    var toDateFilter = toDate ? moment(toDate).format("YYYY-MM-DD") : "";
    var partyId =
      !isEmpty(vendorList) || vendorList.length !== 0 ? vendorList : "";
    var paymentFilter =
      !isEmpty(paymentMode) || paymentMode.length !== 0 ? paymentMode : "";
    var accountFilter =
      !isEmpty(accountList) || accountList.length !== 0 ? accountList : "";

    let searchValue = {};
    searchValue.organizationId = organizationId;

    if (fromDateFilter) {
      searchValue.fromDate = fromDateFilter;
    }
    if (toDateFilter) {
      searchValue.toDate = toDateFilter;
    }
    if (partyId) {
      searchValue.vendorId = partyId;
    }
    if (paymentFilter) {
      searchValue.paymentModeId = paymentFilter;
    }
    if (accountFilter) {
      searchValue.accountId = accountFilter;
    }
    const searchFilterValues = Object.keys(searchValue).forEach(
      (data) => !searchValue[data] && delete searchValue[data]
    );
    console.log(searchFilterValues, "searchFilterValues");
    api
      .post(`/org/getpaymentoutreportexcel`, searchValue)
      .then((response) => {
        const stockReportExcel =
          !isEmpty(response) && response.data.length > 0
            ? response.data.map((data, index) => {
                return {
                  key: index + 1,
                  discountAmount: data.discountAmount,
                  accountName:
                    data.accountDetails !== null &&
                    data.accountDetails &&
                    data.accountDetails.accountHolderName !== undefined &&
                    data.accountDetails.accountNumber !== undefined
                      ? data.accountDetails.accountHolderName +
                        "(" +
                        data.accountDetails.accountName +
                        " - " +
                        data.accountDetails.accountNumber +
                        ")"
                      : data.accountDetails &&
                        data.accountDetails.accountHolderName !== undefined &&
                        data.accountDetails.accountNumber === undefined
                      ? data.accountDetails.accountHolderName +
                        `${data.accountDetails.accountName}`
                      : "--",

                  enterPaymentAmount: data.enterPaymentAmount,
                  notes: data.notes,
                  vendorId: data.vendorId,
                  paymentDate: data.paymentDate
                    ? moment(data.paymentDate).format("DD-MM-YYYY")
                    : "--",
                  paymentModeId: data.paymentModeId,
                  paymentModeName: data.paymentModeName,
                  paymentNo: data.paymentNo,
                  createdAt: data.createdAt
                    ? moment(data.createdAt).format("DD-MM-YYYY")
                    : "",
                  vendorName: data.vendorName,
                  _id: data._id,
                  status: data.status,
                };
              })
            : [];
        setTimeout(() => {
          let headerData = [
            "S.No, Date,Payment No,Vendor Name,Payment Mode, Account, Amount",
          ];

          let usersCsv = !isEmpty(stockReportExcel)
            ? stockReportExcel.reduce((acc, user) => {
                const {
                  key,
                  createdAt,
                  paymentNo,
                  vendorName,
                  paymentModeName,
                  accountName,
                  enterPaymentAmount,
                } = user;
                acc.push([
                  key,
                  createdAt,
                  paymentNo,
                  vendorName,
                  paymentModeName,
                  accountName,
                  enterPaymentAmount,
                ]);

                return acc;
              }, [])
            : false;

          const usersList =
            !isEmpty(usersCsv) && usersCsv.length > 0 ? usersCsv : [];

          downloadFile({
            data: [...headerData, ...usersList].join("\n"),
            fileName: "PaymentOutReport.csv",
            fileType: "text/csv",
          });
          setDownloadLoading(false);
        }, 2500);
        return response.data;
      })
      .catch((error) => Promise.reject(error));
  };

  //window height/width
  function getWindowDimensions() {
    const { innerWidth: width, innerHeight: height } = window;
    return {
      width,
      height,
    };
  }

  const [windowDimensions, setWindowDimensions] = useState(
    getWindowDimensions()
  );

  useEffect(() => {
    function handleResize() {
      setWindowDimensions(getWindowDimensions());
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  //date and iconCalendarClasses
  const dateFieldClasses =
    media == "sm"
      ? "organization-label rounded-sm border border-1 h-[40px] w-[200%] mt-2"
      : media == "xs"
      ? "organization-label rounded-sm border border-1 h-[40px] w-[125%] mt-2"
      : media == "lg" || media == "md"
      ? "organization-label rounded-sm border border-1 h-[40px] w-[100%]"
      : windowDimensions.width >= 1200 && windowDimensions.width < 1300
      ? "organization-label rounded-sm border border-1 h-[40px] w-[116%]"
      : windowDimensions.width >= 1300 && windowDimensions.width < 1400
      ? "organization-label rounded-sm border border-1 h-[40px] w-[129%]"
      : windowDimensions.width >= 1400 && windowDimensions.width < 1500
      ? "organization-label rounded-sm border border-1 h-[40px] w-[141%]"
      : windowDimensions.width >= 1500 && windowDimensions.width < 1600
      ? "organization-label rounded-sm border border-1 h-[40px] w-[155%]"
      : windowDimensions.width >= 1600 && windowDimensions.width < 1700
      ? "organization-label rounded-sm border border-1 h-[40px] w-[168%]"
      : windowDimensions.width >= 1700 && windowDimensions.width < 1800
      ? "organization-label rounded-sm border border-1 h-[40px] w-[180%]"
      : windowDimensions.width >= 1800 && windowDimensions.width < 1900
      ? "organization-label rounded-sm border border-1 h-[40px] w-[194%]"
      : windowDimensions.width >= 1900 && windowDimensions.width < 2000
      ? "organization-label rounded-sm border border-1 h-[40px] w-[206%]"
      : windowDimensions.width >= 2000 && windowDimensions.width < 2150
      ? "organization-label rounded-sm border border-1 h-[40px] w-[218%]"
      : windowDimensions.width >= 2100 && windowDimensions.width < 2200
      ? "organization-label rounded-sm border border-1 h-[40px] w-[239%]"
      : windowDimensions.width >= 2200 && windowDimensions.width < 2300
      ? "organization-label rounded-sm border border-1 h-[40px] w-[250%]"
      : windowDimensions.width >= 2300 && windowDimensions.width < 2400
      ? "organization-label rounded-sm border border-1 h-[40px] w-[266%]"
      : windowDimensions.width >= 2400 && windowDimensions.width < 2600
      ? "organization-label rounded-sm border border-1 h-[40px] w-[273%]"
      : windowDimensions.width >= 2600
      ? "organization-label rounded-sm border border-1 h-[40px] w-[303%]"
      : "organization-label rounded-sm border border-1 h-[40px] w-[145%]";

  const iconCalendarClasses =
    media == "sm"
      ? "top-[12px] text-[16px] right-[-173px] text-[#9e9e9e]"
      : media == "xs"
      ? "top-[12px] text-[16px] right-[-30px] text-[#9e9e9e]"
      : media == "md" || media == "lg"
      ? "top-[3px] text-[16px] right-[3px] text-[#9e9e9e]"
      : windowDimensions.width >= 1200 && windowDimensions.width < 1300
      ? "top-[3px] text-[16px] right-[-28px] text-[#9e9e9e]"
      : windowDimensions.width >= 1300 && windowDimensions.width < 1400
      ? "top-[3px] text-[16px] right-[-54px] text-[#9e9e9e]"
      : windowDimensions.width >= 1400 && windowDimensions.width < 1500
      ? "top-[3px] text-[16px] right-[-74px] text-[#9e9e9e]"
      : windowDimensions.width >= 1500 && windowDimensions.width < 1600
      ? "top-[3px] text-[16px] right-[-101px] text-[#9e9e9e]"
      : windowDimensions.width >= 1600 && windowDimensions.width < 1700
      ? "top-[3px] text-[16px] right-[-127px] text-[#9e9e9e]"
      : windowDimensions.width >= 1700 && windowDimensions.width < 1800
      ? "top-[3px] text-[16px] right-[-148px] text-[#9e9e9e]"
      : windowDimensions.width >= 1800 && windowDimensions.width < 1900
      ? "top-[3px] text-[16px] right-[-172px] text-[#9e9e9e]"
      : windowDimensions.width >= 1900 && windowDimensions.width < 2000
      ? "top-[3px] text-[16px] right-[-197px] text-[#9e9e9e]"
      : windowDimensions.width >= 2000 && windowDimensions.width < 2150
      ? "top-[3px] text-[16px] right-[-218px] text-[#9e9e9e]"
      : windowDimensions.width >= 2150 && windowDimensions.width < 2200
      ? "top-[3px] text-[16px] right-[-254px] text-[#9e9e9e]"
      : windowDimensions.width >= 2200 && windowDimensions.width < 2300
      ? "top-[3px] text-[16px] right-[-271px] text-[#9e9e9e]"
      : windowDimensions.width >= 2300 && windowDimensions.width < 2400
      ? "top-[3px] text-[16px] right-[-286px] text-[#9e9e9e]"
      : windowDimensions.width >= 2400 && windowDimensions.width < 2600
      ? "top-[3px] text-[16px] right-[-312px] text-[#9e9e9e]"
      : windowDimensions.width >= 2600
      ? "top-[3px] text-[16px] right-[-370px] text-[#9e9e9e]"
      : "top-[3px] text-[16px] right-[-78px] text-[#9e9e9e]";

  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title>Payment Out Report | Mbook</title>
        </MetaTags>
      </div>

      <Row className="border-solid rounded-sm bg-[#ffffff]">
        <Col span={24}>
          <div className="font-poppins border border-b-1 border-x-0 border-t-0 pl-[20px] pr-[20px] mt-2 pb-2">
            <div className="flex">
              <h1
                style={{
                  fontFamily: "Poppins",
                }}
                className="text-[16px] font-semibold"
              >
                Payment Out Report
              </h1>
            </div>
          </div>
        </Col>
      </Row>
      <Row
        // className={
        //   paymentOutRows.length == 0 && (media === "sm" || media === "xs")
        //     ? "add-ledger-statment-reports-large-device"
        //     : paymentOutRows.length == 0
        //     ? "add-sales-summary-reports-extra-large-device-without-data"
        //     : (windowDimensions.height >= 700 &&
        //         windowDimensions.height <= 767) ||
        //       (windowDimensions.height > 767 && windowDimensions.height < 830)
        //     ? "add-ledger-statment-reports-large-device"
        //     : windowDimensions.height > 830 && windowDimensions.height < 1000
        //     ? "add-ledger-statment-reports-extra-large-device"
        //     : windowDimensions.height >= 1000
        //     ? "add-ledger-barcode-statment-reports-large-device"
        //     : "add-ledger-statment-reports"
        // }
        className="w-[100%]"
      >
        <Col
          md={24}
          lg={24}
          sm={24}
          xs={24}
          xl={24}
          xxl={24}
          className={
            windowDimensions.height >= 500 && windowDimensions.height <= 700
              ? "mt-2 pr-4 pl-4 pt-3 pb-2 h-[35%] mb-4 bg-[#ffffff] rounded-md"
              : windowDimensions.height >= 700 && windowDimensions.height < 800
              ? "mt-2 pr-4 pl-4 pt-3 pb-2 h-[31%] mb-4 bg-[#ffffff] rounded-md"
              : windowDimensions.height >= 800 && windowDimensions.height < 1000
              ? "mt-2 pr-4 pl-4 pt-3 pb-2 h-[28%] mb-4 bg-[#ffffff] rounded-md"
              : "mt-2 pr-4 pl-4 pt-3 pb-2 h-[22%] mb-4 bg-[#ffffff] rounded-md"
          }
        >
          <Row
            className={
              media === "sm" || media === "xs"
                ? "pr-2 pl-2 pt-3 pb-2 rounded-md"
                : "pr-2 pl-2 pt-3 pb-2  rounded-md"
            }
          >
            <Col md={6} lg={6} sm={24} xs={24} className="pr-3">
              <Typography className="input-label mb-2 text-[14px]">
                Vendor
              </Typography>
              {loading ? (
                <Skeleton.Input
                  style={{
                    width:
                      media == "md"
                        ? "180px"
                        : media == "sm"
                        ? "300px"
                        : "250px",
                    height: "35px",
                  }}
                ></Skeleton.Input>
              ) : (
                <Select
                allowClear
                  value={vendorList}
                  onChange={(newValue) => setVendorList(newValue)}
                  placeholder="Select Vendor"
                  options={vendorOptions}
                  style={{
                    fontFamily: "Poppins",
                  }}
                  className={
                    media == "sm"
                      ? "w-[366px] h-[40px]"
                      : media == "xs"
                      ? "w-[230px] h-[40px]"
                      : "w-[100%] h-[40px]"
                  }
                />
              )}
            </Col>
            <Col md={6} sm={24} lg={6} xs={24} className="pr-4 mb-2">
              <Typography className="input-label mb-2 text-[14px]">
                Payment Mode
              </Typography>
              {loading ? (
                <Skeleton.Input
                  style={{
                    width:
                      media == "md"
                        ? "180px"
                        : media == "sm"
                        ? "300px"
                        : "250px",
                    height: "35px",
                    marginTop: media == "sm" || media == "xs" ? "6px" : "",
                  }}
                ></Skeleton.Input>
              ) : (
                <Select
                allowClear
                  name="paymentMode"
                  value={paymentMode}
                  onChange={(e) => {
                    setPaymentMode(e);
                  }}
                  placeholder="Select Payment Mode"
                  style={{
                    fontFamily: "Poppins",
                  }}
                  options={
                    recordsMetaData ? recordsMetaData.paymentModeOptions : []
                  }
                  className={
                    media == "sm"
                      ? "w-[366px] h-[40px] mt-4"
                      : media == "xs"
                      ? "w-[230px] h-[40px] mt-4"
                      : "w-[100%] h-[40px]"
                  }
                />
              )}
            </Col>
            <Col md={6} sm={24} lg={6} xs={24} className="pr-4 mb-2">
              <Typography className="input-label mb-2 text-[14px]">
                Account
              </Typography>
              {loading ? (
                <Skeleton.Input
                  style={{
                    width:
                      media == "md"
                        ? "180px"
                        : media == "sm"
                        ? "300px"
                        : "250px",
                    height: "35px",
                  }}
                ></Skeleton.Input>
              ) : (
                <Select
                allowClear
                  name="accountList"
                  value={accountList}
                  onChange={(e) => setAccountList(e)}
                  placeholder="Select Account"
                  style={{
                    fontFamily: "Poppins",
                  }}
                  options={partyAccountOptions}
                  className={
                    media == "sm"
                      ? "w-[366px] h-[40px] mt-2"
                      : media == "xs"
                      ? "w-[230px] h-[40px]"
                      : "w-[100%] h-[40px]"
                  }
                />
              )}
            </Col>
            <Col
              md={5}
              lg={5}
              xl={6}
              xxl={6}
              sm={24}
              xs={24}
              className={media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3"}
            >
              <Typography className="input-label mb-2 text-[14px]">
                From Date
              </Typography>
              {loading ? (
                <Skeleton.Input
                  style={{
                    width:
                      media == "md"
                        ? "180px"
                        : media == "sm"
                        ? "300px"
                        : "250px",
                    height: "35px",
                    marginBottom: media == "sm" || media == "xs" ? "5px" : "",
                  }}
                ></Skeleton.Input>
              ) : (
                <DatePicker
                  selected={fromDate}
                  className={dateFieldClasses}
                  // icon={<BiCalendar className={iconCalendarClasses} />}
                  icon={
                    fromDate ? (
                      <CloseOutlined
                        className={iconCalendarClasses}
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent datepicker from opening
                          setFromDate(null); // Clear the date (use null for DatePicker)
                        }}
                      />
                    ) : (
                      <BiCalendar className={iconCalendarClasses} />
                    )
                  }

                  toggleCalendarOnIconClick={true}
                  style={{
                    fontFamily: "Poppins",
                  }}
                  onChange={(date) => setFromDate(date)}
                  popperClassName={"z-10 ml-3"}
                  showIcon
                  todayButton={"Today"}
                  placeholderText="Select From Date"
                />
              )}
            </Col>
            <Col
              md={5}
              lg={5}
              xl={6}
              xxl={6}
              sm={24}
              xs={24}
              className={
                media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3 mt-2"
              }
            >
              <Typography className="input-label mb-2 text-[14px]">
                To Date
              </Typography>
              {loading ? (
                <Skeleton.Input
                  style={{
                    width:
                      media == "md"
                        ? "180px"
                        : media == "sm"
                        ? "300px"
                        : "250px",
                    height: "35px",
                    marginBottom: media == "sm" || media == "xs" ? "5px" : "",
                  }}
                ></Skeleton.Input>
              ) : (
                <DatePicker
                  selected={toDate}
                  toggleCalendarOnIconClick={true}
                  className={dateFieldClasses}
                  // icon={<BiCalendar className={iconCalendarClasses} />}
                  icon={
                    toDate ? (
                      <CloseOutlined
                        className={iconCalendarClasses}
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent datepicker from opening
                          setToDate(null); // Clear the date (use null for DatePicker)
                        }}
                      />
                    ) : (
                      <BiCalendar className={iconCalendarClasses} />
                    )
                  }
                  style={{
                    fontFamily: "Poppins",
                  }}
                  onChange={(date) => setToDate(date)}
                  todayButton={"Today"}
                  popperClassName={"z-10 ml-3"}
                  showIcon
                  placeholderText="Select To Date"
                />
              )}
            </Col>
            <Col md={24} lg={24} sm={24} xs={24} className="pr-2 mt-3">
              <Row
                className={
                  media == "sm" || media == "xs" ? "flex" : "flex justify-end"
                }
              >
                {loading ? (
                  <Skeleton.Input
                    style={{
                      width:
                        media == "md"
                          ? "180px"
                          : media == "sm"
                          ? "300px"
                          : "250px",
                      height: "35px",
                    }}
                  ></Skeleton.Input>
                ) : (
                  <div className="flex">
                    <div
                      style={{
                        fontFamily: "Poppins",
                        fontSize: "13px",
                      }}
                      onClick={() => resetFilters()}
                      className={
                        media == "sm" || media == "xs"
                          ? "cursor-pointer ml-0 text-[#ffffff] text-center rounded-md pt-2 pb-2 pl-5 pr-5 mr-2 bg-[#e74c3c] hover hover:bg-[red]"
                          : "cursor-pointer ml-5 text-[#ffffff] text-center rounded-md pt-2 pb-2 pl-5 pr-5 mr-2 bg-[#e74c3c] hover hover:bg-[red]"
                      }
                    >
                      Reset
                    </div>
                    <div
                      style={{
                        fontFamily: "Poppins",
                        fontSize: "13px",
                      }}
                      onClick={() => applyFilters()}
                      className="cursor-pointer ml-1 text-[#ffffff] text-center rounded-md pt-2 pb-2 pl-5 pr-5 bg-[#12b76ae0] hover hover:bg-[green]"
                    >
                      Filter
                    </div>
                  </div>
                )}
              </Row>
            </Col>
          </Row>
        </Col>
        {/* print, download section */}
        <Col
          md={24}
          lg={24}
          sm={24}
          xs={24}
          className={
            windowDimensions.height >= 500 && windowDimensions.height < 700
              ? "bg-[#ffffff] rounded-md h-[90vh]"
              : windowDimensions.height > 700 && windowDimensions.height < 800
              ? "mt-[15px] h-[100%] bg-[#ffffff] rounded-md"
              : windowDimensions.height >= 800
              ? "mt-[5px] h-[100%] bg-[#ffffff] rounded-md"
              : "bg-[#ffffff] rounded-md"
          }
        >
          <Row className="flex flex-col">
            <Col md={24} lg={24} sm={24} xs={24} className="mt-4 mb-3 pb-5">
              <Row className="flex justify-between">
                <Col
                  md={10}
                  lg={10}
                  sm={18}
                  xs={18}
                  className="pr-3 lg:pr-0 md:pr-0 pl-4"
                >
                  {loading ? (
                    <Skeleton.Input
                      style={{
                        width:
                          media == "md"
                            ? "180px"
                            : media == "sm"
                            ? "300px"
                            : "180px",
                        height: "35px",
                      }}
                    ></Skeleton.Input>
                  ) : (
                    <div className="w-[100%] lg:w-[65%] md:w-[65%]">
                      <AutoComplete
                        style={{
                          marginRight: "10px",
                          fontSize: "11px",
                        }}
                        // onClick={() => setSearchOpen(false)}
                        className="w-[100%]"
                      >
                        <Input.Search
                          size="middle"
                          placeholder="Search Vendor"
                          style={{
                            fontFamily: "Poppins",
                            // minHeight: "35px",
                            fontSize: "11px",
                          }}
                          name="search"
                          value={search}
                          onChange={(e) => handleSearch(e)}
                        />
                      </AutoComplete>
                    </div>
                  )}
                </Col>
                <Col md={14} lg={14} sm={18} xs={18} className="pr-1">
                  <Row className="flex justify-end">
                    <Col
                      md={7}
                      lg={7}
                      sm={24}
                      xs={24}
                      className="pr-3 sm:pr-3 ml-3 sm:ml-3 mt-3 lg:mt-0 md:mt-0 lg:ml-10 md:ml-10"
                    >
                      {loading ? (
                        <Skeleton.Input
                          style={{
                            width:
                              media == "md"
                                ? "180px"
                                : media == "sm"
                                ? "300px"
                                : "180px",
                            paddingRight: media == "md" ? "20px" : "14px",
                            marginLeft:
                              media == "sm" || media == "xs" ? "20px" : "0px",
                            height: "35px",
                          }}
                        ></Skeleton.Input>
                      ) : (
                        <Row>
                          <Col
                            md={24}
                            lg={24}
                            sm={24}
                            xs={24}
                            onClick={handleDownloadPDF}
                            className={
                              media == "sm" || media == "xs"
                                ? "cursor-pointer border pt-[5px] pb-[5px] ml-3 mr-2 rounded-md border-1"
                                : // ? "cursor-pointer border pt-[5px] pb-[5px] ml-3 mr-2 rounded-md border-1"
                                  "cursor-pointer border pt-[5px] pb-[5px] rounded-md border-1"
                              // : "cursor-pointer border pt-[5px] pb-[5px] sm:pl-[5px] md:pl-[10px] pl-[5px] lg:pl-[40px] xl:pl-[40px] xxl:pl-[40px] pr-[30px] rounded-md border-1"
                            }
                            style={{
                              fontFamily: "Poppins",
                            }}
                          >
                            {downloadLoading ? (
                              <p className="flex">
                                {" "}
                                <Spin className="mr-2" /> Downloading
                              </p>
                            ) : (
                              <p
                                className={
                                  media == "sm" || media == "xs"
                                    ? "flex justify-center"
                                    : "flex justify-center"
                                }
                              >
                                <DownloadOutlined className="text-[16px] mr-3" />{" "}
                                Download
                              </p>
                            )}
                          </Col>
                        </Row>
                      )}
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Col>

            <Col
              span={24}
              className={
                media === "xxl"
                  ? "pt-8 pl-4 purchase-invoice-orders pb-12 pr-4"
                  : media === "md"
                  ? "mt-[-10px] pl-4 purchase-invoice-orders pb-12 pr-4"
                  : "pt-1 pl-4 purchase-invoice-orders pb-12 pr-4"
              }
            >
              <Table
                style={{
                  overflow: "hidden",
                }}
                className="custom-header-table"
                bordered
                columns={HeaderData}
                dataSource={
                  paymentOutRows &&
                  paymentOutRows.length > 0 &&
                  !isEmpty(paymentOutRows[0].vendorName)
                    ? paymentOutRows
                    : []
                }
                rowClassName={"table-row-label p-0"}
                expandable={{
                  // expandedRowRender: expandedRowRender,
                  defaultExpandAllRows: false,
                  // expandIconColumnIndex: 5,
                }}
                pagination={{
                  defaultPageSize: 10,
                  showSizeChanger: true,
                  //   onShowSizeChange: (e) => console.log(e, "page limit"),
                  pageSizeOptions: ["5", "10", "20", "30"],
                  onChange: (page, pageSize) =>
                    handlePagination(page, pageSize),
                  showTotal: (total, pageSize) => {
                    // const rowsPerPage =
                    //   sales_summary_report && sales_summary_report.limit;
                    // const currentPage =
                    //   sales_summary_report && sales_summary_report.page;

                    const indexOfLastRow =
                      pageSize && pageSize.length > 0 && pageSize[1];
                    const indexOfFirstRow =
                      pageSize && pageSize.length > 0 && pageSize[0];
                    // const currentRows = data.slice(
                    //   indexOfFirstRow - 1,
                    //   indexOfLastRow
                    // );
                    return (
                      <p
                        style={{
                          fontFamily: "Poppins",
                          fontSize: "12px",
                        }}
                      >
                        Showing rows {indexOfFirstRow} to {indexOfLastRow} of{" "}
                        {!isEmpty(search)
                          ? paymentOutRows.length
                          : payment_out_report && payment_out_report.total
                          ? payment_out_report.total
                          : total}
                      </p>
                    );
                  },
                  // page
                  total: !isEmpty(search)
                    ? paymentOutRows.length
                    : payment_out_report
                    ? payment_out_report.total
                    : "",
                }}
                sortDirections={"ascend"}
                loading={tableLoading ? true : false}
                showSorterTooltip={"sorter-icon"}
                scroll={{
                  y: "100%",
                  x: paymentOutDataTable.length > 0 ? 825 : "100%",
                }}
              />
            </Col>
          </Row>
        </Col>
      </Row>
    </React.Fragment>
  );
};

PaymentOutReport.propTypes = {
  location: PropTypes.any,
  itemId: PropTypes.any,
  organizationId: PropTypes.any,
  vendorName: PropTypes.any,
  ledgerLoading: PropTypes.any,
};

export default PaymentOutReport;
