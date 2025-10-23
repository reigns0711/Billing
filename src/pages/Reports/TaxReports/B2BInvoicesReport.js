/* eslint eqeqeq: "off" */
import React, { useEffect, useState } from "react";
import MetaTags from "react-meta-tags";
import PropTypes from "prop-types";
import {
  Col,
  Row,
  Skeleton,
  Select,
  Table,
  AutoComplete,
  Input,
  Spin,
  Badge,
  Typography,
} from "antd";
import "../index.css";
import { DownloadOutlined, CloseOutlined } from "@ant-design/icons";
import { BiCalendar } from "react-icons/bi";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import { isEmpty } from "lodash";
import useMedia from "use-media-antd-query";
import {
  // loadBillStatusMetaData,
  loadB2BInvoicesReport,
} from "../../../store/reports/actions";
import DatePicker from "react-datepicker";
import api from "../../../helpers";
// import { loadParties } from "../../../store/parties/actions";
import { loadVendor } from "../../../store/vendor/actions";

const B2BInvoicesReport = (props) => {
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

  const media = useMedia();

  const stockGetPayload = {
    organizationId: organizationId,
    page: 1,
    limit: 10,
  };

  //initial state values
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [partyList, setPartyList] = useState([]);
  const [gstInNo, setGstInNo] = useState("");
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
    dispatch(loadB2BInvoicesReport(stockGetPayload));
    // dispatch(loadBillStatusMetaData());
    dispatch(loadVendor({ organizationId: organizationId }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // reducer state
  const { b2b_invoices_list = {} } = useSelector((state) => state.Reports);
  const { vendor_list = {} } = useSelector((state) => state.Vendor);

  const partyOptions =
    vendor_list && vendor_list.length > 0
      ? vendor_list.map((data) => {
          return { value: data._id, label: data.vendorName };
        })
      : [];

  //header columns
  const HeaderData = [
    {
      key: "salesinvoiceNo",
      title: (
        <p className="header-purchase-invoice font-semibold">Invoice No</p>
      ),
      render: (row, text) => (
        <p
          className="ml-1"
          style={{
            fontFamily: "Poppins",
            fontSize: "12px",
          }}
        >
          {text.salesinvoiceNo && text.salesinvoiceNo}
        </p>
      ),
      dataIndex: "salesinvoiceNo",
      width: 142,
    },
    {
      key: "createdAt",
      title: (
        <p className="header-purchase-invoice font-semibold">Invoice Date</p>
      ),
      dataIndex: "createdAt",
      width: 130,
      // fixed: "left",
      render: (row, text) => (
        <p
          className="ml-1"
          style={{
            fontFamily: "Poppins",
            fontSize: "12px",
          }}
        >
          {text.createdAt && text.createdAt}
        </p>
      ),
      sorter: (a, b) => a.createdAt.length - b.createdAt.length,
    },
    {
      key: "gstIn",
      title: (
        <p className="header-purchase-invoice font-semibold">Customer GSTIN</p>
      ),
      render: (row, text) => (
        <p
          className="ml-1"
          style={{
            fontFamily: "Poppins",
            fontSize: "12px",
          }}
        >
          {text.gstIn && text.gstIn}
        </p>
      ),
      dataIndex: "gstIn",
      width: 150,
    },
    {
      key: "partyName",
      title: (
        <p className="header-purchase-invoice font-semibold">Customer Name</p>
      ),
      render: (row, text) => (
        <p
          className="ml-1"
          style={{
            fontFamily: "Poppins",
            fontSize: "12px",
          }}
        >
          {text.partyName && text.partyName}
        </p>
      ),
      dataIndex: "partyName",
      width: 150,
    },
    {
      key: "supplierCode",
      title: (
        <p className="header-purchase-invoice font-semibold">Supplier Code</p>
      ),
      dataIndex: "supplierCode",
      render: (row, text) => (
        <p
          className="ml-1"
          style={{
            fontFamily: "Poppins",
            fontSize: "12px",
          }}
        >
          {text.supplierCode && text.supplierCode}
        </p>
      ),
      width: 140,
    },

    {
      key: "placeofSupply",
      title: (
        <p className="header-purchase-invoice font-semibold">Place Of Supply</p>
      ),
      render: (row, text) => (
        <p className="flex">
          <p
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
            className="ml-1 mt-[0.15rem]"
          >
            {text.placeofSupply
              ? text.placeofSupply.toLocaleString("en-IN")
              : 0}
          </p>
        </p>
      ),
      dataIndex: "placeofSupply",
      width: 150,
    },
    {
      key: "netTotalAmount",
      title: (
        <p className="header-purchase-invoice font-semibold">Invoice Value</p>
      ),
      render: (row, text) => (
        <p className="flex">
          <p>₹.</p>
          <p
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
            className="ml-1 mt-[0.15rem]"
          >
            {text.netTotalAmount
              ? text.netTotalAmount.toLocaleString("en-IN")
              : 0}
          </p>
        </p>
      ),
      dataIndex: "netTotalAmount",
      width: 150,
    },
    {
      key: "totalAmount",
      title: (
        <p className="header-purchase-invoice font-semibold">Taxable Value</p>
      ),
      render: (row, text) => (
        <p className="flex">
          <p>₹.</p>
          <p
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
            className="ml-1 mt-[0.15rem]"
          >
            {text.totalAmount ? text.totalAmount.toLocaleString("en-IN") : 0}
          </p>
        </p>
      ),
      dataIndex: "totalAmount",
      width: 150,
    },
    {
      key: "cgst",
      title: <p className="header-purchase-invoice font-semibold">CGST</p>,
      render: (row, text) => (
        <p className="flex">
          <p>₹.</p>
          <p
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
            className="ml-1 mt-[0.15rem]"
          >
            {text.cgst ? text.cgst.toLocaleString("en-IN") : 0}
          </p>
        </p>
      ),
      dataIndex: "cgst",
      width: 120,
    },
    {
      key: "sgst",
      title: <p className="header-purchase-invoice font-semibold">SGST</p>,
      render: (row, text) => (
        <p className="flex">
          <p>₹.</p>
          <p
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
            className="ml-1 mt-[0.15rem]"
          >
            {text.sgst ? text.sgst.toLocaleString("en-IN") : 0}
          </p>
        </p>
      ),
      dataIndex: "sgst",
      width: 120,
    },
    {
      key: "igst",
      title: <p className="header-purchase-invoice font-semibold">IGST</p>,
      render: (row, text) => (
        <p className="flex">
          <p>₹.</p>
          <p
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
            className="ml-1 mt-[0.15rem]"
          >
            {text.igst ? text.igst.toLocaleString("en-IN") : 0}
          </p>
        </p>
      ),
      dataIndex: "igst",
      width: 120,
    },
    {
      key: "taxRate",
      title: <p className="header-purchase-invoice font-semibold">Tax Rate</p>,
      render: (row, text) => (
        <p className="flex">
          <p
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
            className="ml-1 mt-[0.15rem]"
          >
            {text.taxRate ? Math.round(text.taxRate) + " %" : 0}
          </p>
        </p>
      ),
      dataIndex: "taxRate",
      width: 145,
    },
    {
      key: "totalTax",
      title: <p className="header-purchase-invoice font-semibold">Total Tax</p>,
      render: (row, text) => (
        <p className="flex">
          <p>₹.</p>
          <p
            className="ml-1 mt-[0.15rem]"
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
          >
            {text.totalTax ? text.totalTax.toLocaleString("en-IN") : 0}
          </p>
        </p>
      ),
      dataIndex: "totalTax",
      width: 135,
    },
    {
      key: "reverseCharge",
      title: (
        <p className="header-purchase-invoice font-semibold">Reverse Charge</p>
      ),
      dataIndex: "reverseCharge",
      width: 155,
    },
  ];

  //filters
  const [pageValue, setPageValue] = useState("");
  const [filteredValues, setFilteredValues] = useState("");
  const applyFilters = () => {
    var fromDateFilter = fromDate ? moment(fromDate).format("YYYY-MM-DD") : "";
    var toDateFilter = toDate ? moment(toDate).format("YYYY-MM-DD") : "";
    var partyId =
      !isEmpty(partyList) || partyList.length !== 0 ? partyList : "";
    var gstInNoValue = !isEmpty(gstInNo) ? gstInNo : "";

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
    if (gstInNoValue) {
      searchValue.gstIn = gstInNoValue;
    }
    const searchFilterValues = Object.keys(searchValue).forEach(
      (data) => !searchValue[data] && delete searchValue[data]
    );
    console.log(searchFilterValues, "searchFilterValues");

    setFilteredValues(searchValue);
    setTableLoading(true);
    dispatch(loadB2BInvoicesReport(searchValue));
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  const [b2bInvoicesRows, setB2bInvoicesRows] = useState([
    {
      key: "",
      balanceAmount: "",
      amountreceived: "",
      netTotalAmount: "",
      mobileNo: "",
      salesinvoiceNo: "",
      totalAmount: "",
      totalQty: "",
      createdAt: "",
      purchaseinvoiceNo: "",
      reverseCharge: "",
      totalTax: "",
      remarks: "",
      dueDate: "",
      sgst: "",
      cgst: "",
      igst: "",
      gstIn: "",
      partyName: "",
      _id: "",
    },
  ]);

  console.log(b2bInvoicesRows, "b2bInvoicesRows");
  console.log(b2b_invoices_list, "b2b_invoices_list");

  const b2bDataTable =
    !isEmpty(b2b_invoices_list) && b2b_invoices_list.data.length > 0
      ? b2b_invoices_list.data.map((data, index) => {
          return {
            key: index + 1,
            balanceAmount: data.balance,
            gstIn: data.gstIn,
            cgst: data.CGST !== undefined ? parseFloat(data.CGST) : "--",
            sgst: data.SGST !== undefined ? parseFloat(data.SGST) : "--",
            igst: data.IGST !== undefined ? parseFloat(data.IGST) : "--",
            amountreceived: data.amountreceived,
            netTotalAmount: data.amount,
            mobileNo: data.partyMobileNo ? data.partyMobileNo : "--",
            salesinvoiceNo: data.invoiceNo,
            totalAmount: data.taxableAmount,
            totalQty: data.totalQty,
            taxRate: data.taxRate,
            taxAmount:
              data.CGST !== undefined && data.SGST !== undefined
                ? parseFloat(data.SGST + data.CGST)
                : data.IGST !== undefined
                ? data.IGST
                : 0,
            createdAt: data.date ? moment(data.date).format("DD-MM-YYYY") : "",
            dueDate: data.dueDate
              ? moment(data.dueDate).format("DD-MM-YYYY")
              : "",
            remarks: data.notes ? data.notes : "",
            totalTax: data.totalTax ? data.totalTax : "",
            reverseCharge:
              data.reverseCharge !== undefined ? data.reverseCharge : "--",
            purchaseinvoiceNo: data.purchaseinvoiceNo,
            supplierCode:
              data.supplierCode !== undefined ? data.supplierCode : "--",
            placeofSupply:
              data.placeofSupply !== undefined ? data.placeofSupply : "--",
            paymentMode:
              data.paymentMode !== undefined ? data.paymentMode : "--",
            partyName: data.vendor,
            _id: data._id,
            billStatus: (
              <Badge
                style={{
                  fontFamily: "Poppins",
                }}
                className={
                  data.billStatus === "paid"
                    ? "font-label text-[12px] bg-[#edf6ef] font-semibold capitalize rounded-md text-[#49a563] p-2"
                    : data.billStatus === "partially paid"
                    ? "font-label text-[12px] bg-[#f5f2e5] font-semibold capitalize rounded-md text-[#faad14] p-2"
                    : "font-label text-[12px] bg-[#f1e7e9] font-semibold capitalize rounded-md text-[#d01717] p-2"
                }
              >
                {data.billStatus}
              </Badge>
            ),
            invoiceStatus: (
              <Badge
                style={{
                  fontFamily: "Poppins",
                }}
                className={
                  data.invoiceStatus === "Active"
                    ? "font-label text-[12px] bg-[#edf6ef] font-semibold capitalize rounded-md text-[#49a563] p-2"
                    : "font-label text-[12px] bg-[#f1e7e9] font-semibold capitalize rounded-md text-[#d01717] p-2"
                }
              >
                {data.invoiceStatus}
              </Badge>
            ),
          };
        })
      : [];

  console.log(b2bDataTable, "b2bDataTable");

  useEffect(() => {
    if (b2bDataTable && b2bDataTable.length > 0) {
      setB2bInvoicesRows(b2bDataTable);
    } else {
      setB2bInvoicesRows([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [b2b_invoices_list]);

  //paginations
  const handlePagination = (page, pageSize) => {
    const filter = {
      page: page,
      limit: pageSize,
      organizationId: organizationId,
      vendorId:
        filteredValues && filteredValues.vendorId !== ""
          ? filteredValues.vendorId
          : "",
      // billStatus: filteredValues ? filteredValues.billStatus : "",
      gstIn: filteredValues ? filteredValues.gstIn : "",
      fromDate: filteredValues ? filteredValues.fromDate : "",
      toDate: filteredValues ? filteredValues.toDate : "",
    };
    const searchFilterValues = Object.keys(filter).forEach(
      (data) => !filter[data] && delete filter[data]
    );
    console.log(searchFilterValues, "searchFilterValues");
    setPageValue(page);
    dispatch(loadB2BInvoicesReport(filter));
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  console.log(filteredValues, "filteredValues");
  //search , print and download
  const [search, setSearch] = useState("");

  const handleSearch = (event) => {
    // const filteredRows = b2bDataTable
    //   .filter((row) =>
    //     row.partyName.toLowerCase().includes(event.target.value.toLowerCase())
    //   )
    //   .filter((item, index, self) => self.indexOf(item) === index); // Remove duplicates
    const filteredRows = b2bDataTable.filter(
      (row) =>
        Object.values(row).some((data) =>
          String(data).toLowerCase().includes(event.target.value.toLowerCase())
        )
      // row.productName.toLowerCase().includes(event.target.value.toLowerCase())
    );
    setSearch(event.target.value);
    setB2bInvoicesRows(filteredRows);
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
      !isEmpty(partyList) || partyList.length !== 0 ? partyList : "";
    var gstInNoValue = !isEmpty(gstInNo) ? gstInNo : "";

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
    if (gstInNoValue) {
      searchValue.gstIn = gstInNoValue;
    }
    const searchFilterValues = Object.keys(searchValue).forEach(
      (data) => !searchValue[data] && delete searchValue[data]
    );
    console.log(searchFilterValues, "searchFilterValues");
    

    api
      .post(`/org/b2binvoicesreportexcel`, searchValue)
      .then((response) => {
        const stockReportExcel =
          !isEmpty(response) && response.data.data.length > 0
            ? response.data.data.map((data, index) => {
                return {
                  key: index + 1,
                  balanceAmount: data.balance,
                  gstIn: data.gstIn,
                  cgst:
                    data.CGST !== undefined && data.CGST !== null
                      ? parseFloat(data.CGST).toFixed(2)
                      : "0",
                  sgst:
                    data.SGST !== undefined && data.SGST !== null
                      ? parseFloat(data.SGST).toFixed(2)
                      : "0",
                  igst:
                    data.IGST !== undefined && data.IGST !== null
                      ? parseFloat(data.IGST).toFixed(2)
                      : "0",
                  amountreceived: data.amountreceived,
                  netTotalAmount:
                    data.amount !== undefined && data.amount !== null
                      ? parseFloat(data.amount).toFixed(2)
                      : "0",
                  mobileNo: data.partyMobileNo ? data.partyMobileNo : "--",
                  salesinvoiceNo: data.invoiceNo,
                  totalAmount:
                    data.taxableAmount !== undefined
                      ? parseFloat(data.taxableAmount).toFixed(2)
                      : "0",
                  totalQty: data.totalQty,
                  taxRate:
                    data.taxRate !== undefined
                      ? Math.round(data.taxRate) + " %"
                      : "",
                  taxAmount:
                    data.CGST !== undefined && data.SGST !== undefined
                      ? parseFloat(data.SGST + data.CGST)
                      : data.IGST !== undefined
                      ? data.IGST
                      : 0,
                  createdAt: data.date
                    ? moment(data.date).format("DD-MM-YYYY")
                    : "",
                  dueDate: data.dueDate
                    ? moment(data.dueDate).format("DD-MM-YYYY")
                    : "",
                  remarks: data.notes ? data.notes : "",
                  totalTax:
                    data.totalTax !== undefined
                      ? parseFloat(data.totalTax).toFixed(2)
                      : "",
                  reverseCharge:
                    data.reverseCharge !== undefined
                      ? data.reverseCharge
                      : "--",
                  purchaseinvoiceNo: data.purchaseinvoiceNo,
                  supplierCode:
                    data.supplierCode !== undefined ? data.supplierCode : "--",
                  placeofSupply:
                    data.placeofSupply !== undefined
                      ? data.placeofSupply
                      : "--",
                  paymentMode:
                    data.paymentMode !== undefined ? data.paymentMode : "--",
                  partyName: data.vendor,
                  _id: data._id,
                  billStatus: data.billStatus,
                  invoiceStatus: data.invoiceStatus,
                };
              })
            : [];
        setTimeout(() => {
          let headerData = [
            "S.No, Invoice No, Invoice Date, Customer GSTIN,Customer Name,Supplier Code,Place Of Supply,Invoice Value, Taxable Value, CGST, SGST, IGST,Tax Rate , Total Tax, Reverse Charge",
          ];

          let usersCsv = !isEmpty(stockReportExcel)
            ? stockReportExcel.reduce((acc, user) => {
                const {
                  key,
                  salesinvoiceNo,
                  createdAt,
                  gstIn,
                  partyName,
                  supplierCode,
                  placeofSupply,
                  netTotalAmount,
                  totalAmount,
                  cgst,
                  sgst,
                  igst,
                  taxRate,
                  totalTax,
                  reverseCharge,
                } = user;
                acc.push([
                  key,
                  salesinvoiceNo,
                  createdAt,
                  gstIn,
                  partyName,
                  supplierCode,
                  placeofSupply,
                  netTotalAmount,
                  totalAmount,
                  cgst,
                  sgst,
                  igst,
                  taxRate,
                  totalTax,
                  reverseCharge,
                ]);

                return acc;
              }, [])
            : false;

          const usersList =
            !isEmpty(usersCsv) && usersCsv.length > 0 ? usersCsv : [];

          downloadFile({
            data: [...headerData, ...usersList].join("\n"),
            fileName: "B2BInvoicesReport.csv",
            fileType: "text/csv",
          });
          setDownloadLoading(false);
        }, 2500);
        return response.data;
      })
      .catch((error) => {
        setDownloadLoading(false);
        Promise.reject(error);
      });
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
          <title>B2B Invoices Report | Mbook</title>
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
                B2B Invoices Report
              </h1>
            </div>
          </div>
        </Col>
      </Row>
      <Row
        // className={
        //   b2bInvoicesRows.length == 0
        //     ? "add-sales-summary-reports-extra-large-device-without-data"
        //     : (windowDimensions.height >= 700 &&
        //         windowDimensions.height <= 767) ||
        //       (windowDimensions.height > 767 && windowDimensions.height < 830)
        //     ? "add-ledger-statment-reports-large-device"
        //     : windowDimensions.height > 830 && windowDimensions.height < 1000
        //     ? "add-ledger-statment-reports-extra-large-device"
        //     : windowDimensions.height > 1000
        //     ? "add-sales-summary-reports-extra-large-device"
        //     : "add-ledger-statment-reports"
        // }
        className="w-[100%]"
      >
        <Col
          md={24}
          lg={24}
          sm={24}
          xs={24}
          className={
            media === "sm" || media === "xs"
              ? "mt-2 pr-4 pl-4 pt-3 pb-2 h-[62%] mb-4 bg-[#ffffff] rounded-md"
              : windowDimensions.height >= 500 && windowDimensions.height <= 700
              ? "mt-2 pr-4 pl-4 pt-3 pb-2 h-[32%] mb-4 bg-[#ffffff] rounded-md"
              : windowDimensions.height >= 700 && windowDimensions.height < 1000
              ? "mt-2 pr-4 pl-4 pt-3 pb-2 h-[23%] mb-4 bg-[#ffffff] rounded-md"
              : "mt-2 pr-4 pl-4 pt-3 pb-2 h-[16%] mb-4 bg-[#ffffff] rounded-md"
          }
        >
          <Row
            className={
              windowDimensions.height > 700
                ? "pr-2 pl-2 pt-3 rounded-md"
                : "pr-2 pl-2 pt-3 pb-2 rounded-md"
            }
          >
            <Col
              md={6}
              lg={6}
              sm={24}
              xs={24}
              className={media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3"}
            >
              <Typography className="input-label mb-2 text-[14px]">
                Customer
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
                  value={partyList}
                  onChange={(newValue) => setPartyList(newValue)}
                  // onChange={(e, options) =>
                  //   setPartyList({
                  //     value: e,
                  //     label: options && options.label,
                  //   })
                  // }
                  placeholder="Select Customer"
                  showSearch
                  optionFilterProp="label"
                  filterOption={(input, option) =>
                    (option?.label ?? "")
                      .toLowerCase()
                      .includes(input.toLowerCase())
                  }
                  options={partyOptions}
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
            <Col
              md={6}
              lg={6}
              sm={24}
              xs={24}
              className={media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3"}
            >
              <Typography className="input-label mb-2 text-[14px]">
                Gst No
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
                <Input
                  value={gstInNo}
                  onChange={(e) => setGstInNo(e.target.value)}
                  placeholder="Enter Gst No"
                  style={{
                    fontFamily: "Poppins",
                  }}
                  maxLength={15}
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
            <Col
              md={6}
              lg={6}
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
                  toggleCalendarOnIconClick={true}
                  selected={fromDate}
                  className={dateFieldClasses}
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
                  onChange={(date) => setFromDate(date)}
                  popperClassName={"z-10 ml-3"}
                  showIcon
                  placeholderText="Select From Date"
                />
              )}
            </Col>
            <Col
              md={6}
              lg={6}
              sm={24}
              xs={24}
              className={media == "sm" || media == "xs" ? "mt-2 pr-3" : "pr-3"}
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
                  toggleCalendarOnIconClick={true}
                  selected={toDate}
                  className={dateFieldClasses}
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
                  onChange={(date) => setToDate(date)}
                  showIcon
                  placeholderText="Select To Date"
                />
              )}
            </Col>
            <Col
              md={24}
              lg={24}
              sm={24}
              xs={24}
              className={
                media == "sm" || media == "xs"
                  ? "pr-2 w-[100%] mt-6"
                  : "pr-2 mt-6"
              }
            >
              <Row
                className={
                  media == "sm" || media == "xs" ? "flex" : "flex justify-end"
                }
              >
                {/* <Col
                  md={12}
                  lg={12}
                  sm={24}
                  xs={24}
                  className="pl-0 md:pl-10 lg:pl-10 xl:pl-10"
                > */}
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
                  <div
                    className={
                      media == "sm" || media == "xs"
                        ? "flex w-[100%]"
                        : "flex mb-3"
                    }
                  >
                    <div
                      style={{
                        fontFamily: "Poppins",
                        fontSize: "13px",
                      }}
                      onClick={() => {
                        setFromDate("");
                        setToDate("");
                        setPartyList([]);
                        setGstInNo("");
                        setTableLoading(true);
                        setTimeout(() => {
                          setTableLoading(false);
                        }, 2000);
                        setFilteredValues({
                          page: pageValue,
                          limit: 10,
                          organizationId: organizationId,
                        });
                        dispatch(loadB2BInvoicesReport(stockGetPayload));
                      }}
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
                {/* </Col> */}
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
            windowDimensions.height > 700 &&
            windowDimensions.height < 830 &&
            b2bDataTable.length > 0
              ? "mt-[1px] h-[80%] bg-[#ffffff] rounded-md"
              : windowDimensions.height > 830 &&
                windowDimensions.height < 1000 &&
                b2bDataTable.length > 0
              ? "mt-[1px] h-[80%] bg-[#ffffff] rounded-md"
              : windowDimensions.height > 700 &&
                windowDimensions.height < 830 &&
                b2bDataTable.length == 0
              ? "mt-[1px] h-[80%] bg-[#ffffff] rounded-md"
              : windowDimensions.height > 830 &&
                windowDimensions.height < 1000 &&
                b2bDataTable.length == 0
              ? "mt-[1px] h-[80%] bg-[#ffffff] rounded-md"
              : windowDimensions.height >= 1000
              ? "mt-[1px] h-[80%] bg-[#ffffff] rounded-md"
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
                          placeholder="Search Customer"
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
                  ? "pt-4 pl-4 purchase-invoice-orders bg-[#ffffff] pb-12 pr-4"
                  : media === "md"
                  ? "mt-[-10px] pl-4 purchase-invoice-orders bg-[#ffffff] pb-12 pr-4"
                  : "pt-1 pl-4 purchase-invoice-orders bg-[#ffffff] pb-[100px] pr-4"
              }
            >
              <Table
                style={{
                  overflow: "hidden",
                }}
                bordered
                columns={HeaderData}
                dataSource={
                  b2bInvoicesRows &&
                  b2bInvoicesRows.length > 0 &&
                  !isEmpty(b2bInvoicesRows[0].createdAt)
                    ? b2bInvoicesRows
                    : []
                }
                rowClassName={"p-0"}
                expandable={{
                  // expandedRowRender: expandedRowRender,
                  defaultExpandAllRows: false,
                  // expandIconColumnIndex: 5,
                }}
                pagination={{
                  defaultPageSize: 10,
                  showSizeChanger: true,
                  // onShowSizeChange: (e) => console.log(e, "page limit"),
                  pageSizeOptions: ["5", "10", "20", "30"],
                  onChange: (page, pageSize) =>
                    handlePagination(page, pageSize),
                  // page
                  total: !isEmpty(search)
                    ? b2bInvoicesRows.length
                    : b2b_invoices_list && b2b_invoices_list.pagination
                    ? b2b_invoices_list.pagination.totalItems
                    : "",
                  showTotal: (total, pageSize) => {
                    console.log(total, "total");
                    console.log(pageSize, "pageSize");
                    // const rowsPerPage =
                    //   b2b_invoices_list && b2b_invoices_list.limit;
                    // const currentPage =
                    //   b2b_invoices_list && b2b_invoices_list.page;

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
                          ? b2bInvoicesRows.length
                          : b2b_invoices_list && b2b_invoices_list.pagination
                          ? b2b_invoices_list.pagination.totalItems
                          : total}
                      </p>
                    );
                  },
                }}
                sortDirections={"ascend"}
                loading={tableLoading ? true : false}
                showSorterTooltip={"sorter-icon"}
                className="custom-header-table"
                scroll={{
                  y: "100%",
                  x: b2bDataTable.length > 0 ? 1125 : "100%",
                }}
              />
            </Col>
          </Row>
        </Col>
      </Row>
    </React.Fragment>
  );
};

B2BInvoicesReport.propTypes = {
  location: PropTypes.any,
  itemId: PropTypes.any,
  organizationId: PropTypes.any,
  partyName: PropTypes.any,
  ledgerLoading: PropTypes.any,
};

export default B2BInvoicesReport;
