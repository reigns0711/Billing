/* eslint eqeqeq: "off" */
import React, { useEffect, useRef, useState } from "react";
import MetaTags from "react-meta-tags";
import {
  Col,
  Row,
  Modal,
  Tooltip,
  // Badge,
  Input,
  Select,
  Typography,
  Skeleton,
  Popover,
  Button,
  Spin,
  Image,
  Badge,
  Divider,
} from "antd";
import {
  // EditOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
  ExclamationCircleOutlined,
  DownloadOutlined,
  DownOutlined,
  ShareAltOutlined,
  PrinterFilled,
} from "@ant-design/icons";
import DatePicker from "react-datepicker";
import "./index.css";
// import { Link } from "react-router-dom";
import { useHistory } from "react-router";
import moment from "moment";
import PropTypes from "prop-types";
import { isEmpty } from "lodash";
import { useDispatch, useSelector } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import { loadPurchaseInvoice } from "../../store/purchase-invoice/actions";
import { ledgerStatementList } from "../Items/data";
// import html2canvas from "html2canvas";
import { ToWords } from "to-words";
// import jsPDF from "jspdf";
import ReactToPrint from "react-to-print";
import useMedia from "use-media-antd-query";
import api from "../../helpers";
import {
  loadPaymentOutList,
  loadPaymentOutListRecordsMetaData,
} from "../../store/payment-out/actions";
import { formatAmount } from "../../components/utils";
import { loadPartyAccountList } from "../../store/payment-in/actions";
import SimpleReactValidator from "simple-react-validator";
import { BiCalendar } from "react-icons/bi";
import { loadVendor } from "../../store/vendor/actions";
import { FaRegEdit } from "react-icons/fa";
import html2pdf from "html2pdf.js";

const PurchaseInvoiceSelection = (props) => {
  const dispatch = useDispatch();
  const media = useMedia();
  const history = useHistory();

  //organisation id from login response
  const userName = localStorage.getItem("authData");
  const userDetails = localStorage.getItem("organizationDetails");

  const userNameDetails = JSON.parse(userName);
  const userOrganizationDetails = JSON.parse(userDetails);

  const userInfoDetails =
    !isEmpty(userNameDetails) &&
    userNameDetails.user &&
    userNameDetails.user.organizations.length > 0
      ? userNameDetails.user.organizations[0].organizationId
      : "";
  const userOrganisationName = !isEmpty(userNameDetails)
    ? userNameDetails.user.organizations[0].organizationName
    : "";
  const createdById = !isEmpty(userNameDetails) ? userNameDetails.user._id : "";
  const userInfoMobile = !isEmpty(userNameDetails)
    ? userNameDetails.user.mobileNo
    : "";
  const purchaseListId = { organizationId: userInfoDetails };

  const orgAddress =
    userOrganizationDetails !== undefined &&
    userOrganizationDetails.address !== undefined
      ? userOrganizationDetails.address +
        ", " +
        userOrganizationDetails.city +
        ", " +
        userOrganizationDetails.stateName +
        ", " +
        userOrganizationDetails.countryName +
        " - " +
        userOrganizationDetails.pinCode
      : "";
  const stateId =
    userOrganizationDetails &&
    userOrganizationDetails !== undefined &&
    userOrganizationDetails.stateId !== undefined
      ? userOrganizationDetails.stateId
      : "";
  //Props values from parties home

  const itemList =
    props.location && props.location.state ? props.location.state.itemLi : "";

  // const organizationId = props.location.state
  //   ? props.location.state.organizationId
  //   : "";
  const userId = props.location.state ? props.location.state.userId : "";

  // const partyTabId =
  //   props.location && props.location.state ? props.location.state.data._id : "";

  const purchaseData =
    props.location && props.location.state
      ? props.location.state.purchaseInvoice
      : "";
  const purchaseInvoiceVendorAddress =
    props.location &&
    props.location.state &&
    props.location.state.purchaseInvoice &&
    props.location.state.purchaseInvoice.vendorAddress.length > 0
      ? props.location.state.purchaseInvoice.vendorAddress[0]
      : "";

  //initial state
  const simpleValidator = useRef(new SimpleReactValidator());
  const [, forceUpdate] = useState();

  const [loading, setLoading] = useState(false);
  const [pageRouting, setPageRouting] = useState(false);
  const [paymentDate, setPaymentDate] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState([]);
  const [paymentModeId, setPaymentModeId] = useState("");
  const [paymentInNo, setPaymentInNo] = useState("");
  const [accountList, setAccountList] = useState([]);
  const [paymentInData, setPaymentInData] = useState({
    paymentAmount: "",
    _id: "",
    partyId: "",
    accountId: "",
    paymentModeId: "",
    // paymentAmount: "",
    paymentInNo: "",
    description: "",
  });
  const handlePaymentChange = (e) => {
    setPaymentInData({
      ...paymentInData,
      [e.target.name]: e.target.value,
    });
  };

  const today = moment().format("YYYY-MM-DD");

  //api loader
  useEffect(() => {
    dispatch(loadPurchaseInvoice(purchaseListId));
    const initialPaymentModeId = "66c9bd5ab3fca462ca48a87e";
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 2000);
    setPaymentMode("Cash");
    setPaymentModeId(initialPaymentModeId);
    setPaymentDate(today);
    dispatch(loadPaymentOutListRecordsMetaData());
    dispatch(
      loadVendor({
        organizationId: userInfoDetails,
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //reducer
  const { recordsMetaData = {} } = useSelector((state) => state.PaymentOut);
  const { party_account_list = [] } = useSelector((state) => state.PaymentIn);
  const { vendor_list = [] } = useSelector((state) => state.Vendor);
  const { purchase_invoice_list = [] } = useSelector(
    (state) => state.PurchaseInvoice
  );
  const { organization_list = [] } = useSelector((state) => state.Organisation);
  const GSTIN =
    organization_list &&
    organization_list !== undefined &&
    organization_list.gstNumber !== undefined
      ? organization_list.gstNumber
      : "";
  //party options
  const vendorOptions =
    vendor_list && vendor_list.length > 0
      ? vendor_list.map((data) => {
          return {
            label: data.vendorName,
            value: data._id,
            currentBalance: data.currentBalance,
          };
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
            label: data.accountName,
            value: data._id,
          };
        })
      : [];

  const purchaseBillStatus =
    purchase_invoice_list && purchase_invoice_list.length > 0
      ? purchase_invoice_list.find((data) => data._id === purchaseData._id)
      : "";

  //bill status
  const billStatus =
    purchaseBillStatus &&
    purchaseBillStatus !== "" &&
    purchaseBillStatus &&
    purchaseBillStatus.billStatus &&
    purchaseBillStatus.billStatus.length > 0
      ? purchaseBillStatus.billStatus[0].billStatusNo
      : purchaseData &&
        purchaseData.billStatus &&
        purchaseData.billStatus.length > 0
      ? purchaseData.billStatus[0].billStatusNo
      : "";
  const billStatusName =
    purchaseBillStatus &&
    purchaseBillStatus !== "" &&
    purchaseBillStatus &&
    purchaseBillStatus.billStatus &&
    purchaseBillStatus.billStatus.length > 0
      ? purchaseBillStatus.billStatus[0].statusName
      : purchaseData &&
        purchaseData.billStatus &&
        purchaseData.billStatus.length > 0
      ? purchaseData.billStatus[0].statusName
      : "";
  //payment change
  const handlePaymentAmountChange = (e) => {
    const inputValue = e.target.value;

    // Only allow numeric input and optional decimal point
    if (!/^\d*\.?\d*$/.test(inputValue)) return;

    // Allow empty string
    if (inputValue === "") {
      setPaymentAmount("");
      return;
    }

    const numericValue = parseFloat(inputValue);

    // Block value >= balanceAmount
    if (numericValue > purchaseData.balanceAmount) {
      toast.warning("Enter a value less than the balance amount");
      return;
    }

    setPaymentAmount(inputValue);
    // const remainingPayment = paymentAmount;
  };

  const balanceAmountDetails =
    purchaseBillStatus &&
    purchaseBillStatus.balanceAmount !== undefined &&
    purchaseBillStatus.balanceAmount;

  const pendingAmount =
    balanceAmountDetails > 0
      ? parseFloat(balanceAmountDetails - paymentAmount)
      : balanceAmountDetails === 0
      ? 0
      : parseFloat(purchaseData.balanceAmount - paymentAmount);

  //category api integrations
  const [deletePurchaseModal, setDeletePurchaseModal] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [paymentButtonDisabled, setPaymentButtonDisabled] = useState(false);
  const [recordPaymentModal, setRecordPaymentModal] = useState(false);

  //deletPurchase api integrations
  const deletePurchaseInvoices = () => {
    setIsButtonDisabled(true);
    setTimeout(() => {
      setIsButtonDisabled(false);
    }, 6000);
    const itemListData = {
      organizationId: userInfoDetails,
      piId: purchaseData._id,
      deletedBy: !isEmpty(userNameDetails) ? userNameDetails.user._id : "",
    };
    api
      .post("/org/deletepurchaseinvoice", itemListData)
      .then((res) => {
        setTimeout(() => {
          toast.error("Purchase Invoices deleted successfully");
          dispatch(loadPurchaseInvoice(purchaseListId));
          setDeletePurchaseModal(false);
          setTimeout(() => {
            history.push("/purchase-invoice");
          }, 1000);
        }, 1000);
        return res.data;
      })
      .catch((error) => {
        const errorMsg =
          (error &&
            error.response &&
            error.response.data &&
            error.response.data.message) ||
          (error &&
            error.response &&
            error.response.data &&
            error.response.data.error);
        toast.error(errorMsg || "there is an issue while adding prefix");
        return Promise.reject(error);
      });
    // dispatch(deletePurchaseList(itemListData));
  };

  //Ledger statement section

  // const startOfMonth = moment().startOf("month").format("YYYY-MM-DD");
  // const endOfMonth = moment().endOf("month").format("YYYY-MM-DD");

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 2000);
    // setLedgerData({
    //   startMonth: "",
    //   endMonth: "",
    //   startOfMonth: startOfMonth,
    //   endOfMonth: endOfMonth,
    // });
  }, []);

  const items = purchaseData?.items || [];

  const taxData =
    Array.isArray(items) && items.length > 0 && items[0]?.itemId
      ? items.reduce((acc, item) => {
          const taxValue = item.taxPercentageName ?? "0";

          const existing = acc[taxValue] || {
            taxPercentageName: taxValue,
            count: 0,
            totalSum: 0,
            qty: 0,
            priceofitem: 0,
            discount: 0,
            hsnCode: "",
          };
          console.log(item, "item from tax");
          const qty = item.qty || 0;
          const priceofitem = item.priceofitem || 0;
          // Always create a new object (never modify in-place)
          acc[taxValue] = {
            ...existing,
            count: existing.count + 1,
            totalSum: existing.totalSum + (item.tax || 0),
            qty: qty,
            priceofitem: existing.priceofitem + qty * priceofitem,
            discount: existing.discount,
            hsnCode: existing.hsnCode,
            taxPercentageName: existing.taxPercentageName,
          };

          return acc;
        }, {})
      : {};

  console.log(taxData, "taxData");

  // Common taxes (appear more than once) with their total sum
  const commonTaxes =
    taxData !== undefined
      ? Object.keys(taxData)
          .filter((tax) => taxData[tax].count > 1)
          .map((tax) => {
            return {
              // tax: Number(tax),
              tax: taxData[tax].totalSum,
              qty: taxData[tax].qty,
              taxPercentageName: taxData[tax].taxPercentageName,
              priceofitem: taxData[tax].priceofitem,
              discount: taxData[tax].discount,
              hsnCode: taxData[tax].hsnCode,
            };
          })
      : [];
  console.log(commonTaxes, "commonTaxes");
  // Unique taxes (appear only once)
  const uniqueTaxes =
    taxData !== undefined
      ? Object.keys(taxData)
          .filter((tax) => taxData[tax].count === 1)
          .map((tax) => {
            return {
              // tax: Number(tax),
              tax: taxData[tax].totalSum,
              qty: taxData[tax].qty,
              taxPercentageName: taxData[tax].taxPercentageName,
              priceofitem: taxData[tax].priceofitem,
              discount: taxData[tax].discount,
              hsnCode: taxData[tax].hsnCode,
            };
          })
      : [];

  const combinedTaxes =
    commonTaxes && commonTaxes.length > 0 && uniqueTaxes.length > 0
      ? commonTaxes.concat(uniqueTaxes)
      : commonTaxes && commonTaxes.length > 0 && uniqueTaxes.length == 0
      ? commonTaxes
      : commonTaxes && commonTaxes.length == 0 && uniqueTaxes.length > 0
      ? uniqueTaxes
      : [];

  const toWords = new ToWords();

  //state data's

  const [downloadLoading, setDownloadLoading] = useState(false);
  const [purchasePrint, setPurchasePrint] = useState(false);
  const purchaseOrderRef = useRef(null);
  //download pdf
  const handleDownloadPDF = () => {
    setDownloadLoading(true);
    setTimeout(() => {
      setDownloadLoading(false);
    }, 3000);
    const content = purchaseOrderRef.current;
    const opt = {
      margin: 5,
      filename: `${purchaseData && purchaseData.vendorName}_Purchase_${
        purchaseData && purchaseData.prefixName !== undefined
          ? purchaseData.prefixName + purchaseData.purchaseinvoiceNo
          : purchaseData.purchaseinvoiceNo
      }.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    html2pdf().set(opt).from(content).save();
    // setTimeout(() => {
    //   html2canvas(content, {
    //     scale: 1.5,
    //     useCORS: true,
    //     logging: false,
    //     willReadFrequently: false, // helps reduce memory load
    //   }).then((canvas) => {
    //     const imgData = canvas.toDataURL("image/png");
    //     const pdf = new jsPDF("p", "mm", "a4");
    //     const imgProps = pdf.getImageProperties(imgData);
    //     const pdfWidth = 210; // A4 width in mm
    //     // const pdfHeight = 297; // A4 height in mm
    //     const imgWidth = pdfWidth - 17; // add margin if needed
    //     const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
    //     // const imgWidth = 195;
    //     // const imgHeight = (canvas.height * imgWidth) / canvas.width;
    //     pdf.addImage(imgData, "PNG", 8, 8, imgWidth, imgHeight);
    //     pdf.save(
    // `${purchaseData && purchaseData.vendorName}_Purchase_${
    //   purchaseData && purchaseData.prefixName !== undefined
    //     ? purchaseData.prefixName + purchaseData.purchaseinvoiceNo
    //     : purchaseData.purchaseinvoiceNo
    // }.pdf`
    //     );
    //     // Specify the name of the downloaded PDF file
    //   });
    // }, 1200);
  };

  const currentBalanceList =
    vendorOptions &&
    vendorOptions.length > 0 &&
    purchaseData.vendorId !== undefined
      ? vendorOptions.find((data) => data.value === purchaseData.vendorId)
      : "";
  const currentBalance = !isEmpty(currentBalanceList)
    ? currentBalanceList.currentBalance
    : "";
  //create payment Out api
  const createPaymentOutApi = () => {
    if (simpleValidator.current.allValid()) {
      if (
        paymentMode === "66c9bd6fb3fca462ca48a880" ||
        paymentMode === "66c9bd7bb3fca462ca48a882" ||
        paymentMode === "679331b9c4e15919fa3a8b54" ||
        paymentMode === "67933210c4e15919fa3a8b56" ||
        paymentMode === "67933226c4e15919fa3a8b58"
      ) {
        setPaymentButtonDisabled(true);
        setTimeout(() => {
          setPaymentButtonDisabled(false);
        }, 4000);
        const paymentDetails = {
          organizationId: userInfoDetails,
          vendorId: purchaseData.vendorId,
          enterPaymentAmount: parseInt(paymentAmount),
          paymentDate: paymentDate
            ? moment(paymentDate).format("YYYY-MM-DD")
            : "",
          paymentModeId: paymentMode,
          isPurchasePaymentOut: true,
          // isType:
          //   prefix_settings_list &&
          //   !isEmpty(prefix_settings_list._id) &&
          //   prefix_settings_list.isEnable == true
          //     ? "isPaymentOut"
          //     : "",
          // if payment mode bank or cheque means provide accountId
          accountId: accountList.length == 0 ? "" : accountList,
          // paymentNo: paymentInNo,
          currentBalance: currentBalance,
          purchaseInvoices: [
            {
              piId: purchaseData._id,
              piDate: moment(purchaseData.purchaseinvoiceDate).format(
                "YYYY-MM-DD"
              ),
              dueDate: moment(purchaseData.dueDate).format("YYYY-MM-DD"),
              invoiceNumber:
                purchaseData.prefixName !== undefined
                  ? purchaseData.prefixName + purchaseData.purchaseinvoiceNo
                  : purchaseData.purchaseinvoiceNo,
              invoiceAmount: purchaseData.totalAmount,
              invoicePendingAmount: pendingAmount,
              amountSettled: parseFloat(paymentAmount),
            },
          ],
          notes: paymentInData.description,
          createdBy: createdById,
        };
        const paymentListArray = Object.keys(paymentDetails).forEach(
          (k) =>
            (paymentDetails[k] === undefined || paymentDetails[k] === "") &&
            delete paymentDetails[k]
        );
        console.log(paymentListArray);
        api
          .post("/org/addpaymentout", paymentDetails)
          .then((res) => {
            toast.success("Payment Out created successfully");
            dispatch(loadPurchaseInvoice({ organizationId: userInfoDetails }));
            dispatch(loadPaymentOutList({ organizationId: userInfoDetails }));
            dispatch(
              loadVendor({
                organizationId: userInfoDetails,
              })
            );
            setRecordPaymentModal(false);
            // setTimeout(() => {
            //   history.push("/payment-out");
            // }, 2500);
            return res.data;
          })
          .catch((error) => {
            const errorMsg =
              (error &&
                error.response &&
                error.response.data &&
                error.response.data.message) ||
              (error &&
                error.response &&
                error.response.data &&
                error.response.data.error);
            toast.error(
              errorMsg || "There is a an issue while adding the purchase"
            );
            Promise.reject(error);
          });
      } else {
        setPaymentButtonDisabled(true);
        setTimeout(() => {
          setPaymentButtonDisabled(false);
        }, 4000);
        const paymentDetails = {
          organizationId: userInfoDetails,
          vendorId: purchaseData.vendorId,
          enterPaymentAmount: parseInt(paymentAmount),
          paymentDate: paymentDate
            ? moment(paymentDate).format("YYYY-MM-DD")
            : "",
          paymentModeId: paymentMode == "Cash" ? paymentModeId : paymentMode,
          // if payment mode bank or cheque means provide accountId
          // accountId: accountList,
          isPurchasePaymentOut: true,
          paymentNo: paymentInNo,
          notes: paymentInData.description,
          // isType:
          //   prefix_settings_list &&
          //   !isEmpty(prefix_settings_list.isType) &&
          //   prefix_settings_list.isEnable == true
          //     ? "isPaymentOut"
          //     : "",
          currentBalance: currentBalance,
          purchaseInvoices: [
            {
              piId: purchaseData._id,
              piDate: moment(purchaseData.purchaseinvoiceDate).format(
                "YYYY-MM-DD"
              ),
              dueDate: moment(purchaseData.dueDate).format("YYYY-MM-DD"),
              invoiceNumber:
                purchaseData.prefixName !== undefined
                  ? purchaseData.prefixName + purchaseData.purchaseinvoiceNo
                  : purchaseData.purchaseinvoiceNo,
              invoiceAmount: purchaseData.totalAmount,
              invoicePendingAmount: pendingAmount,
              amountSettled: parseFloat(paymentAmount),
            },
          ],
          createdBy: createdById,
        };
        const paymentListArray = Object.keys(paymentDetails).forEach(
          (k) =>
            (paymentDetails[k] === undefined || paymentDetails[k] === "") &&
            delete paymentDetails[k]
        );
        console.log(paymentListArray);
        api
          .post("/org/addpaymentout", paymentDetails)
          .then((res) => {
            toast.success("Payment Out created successfully");
            dispatch(loadPurchaseInvoice({ organizationId: userInfoDetails }));
            dispatch(loadPaymentOutList({ organizationId: userInfoDetails }));
            dispatch(
              loadVendor({
                organizationId: userInfoDetails,
              })
            );
            setRecordPaymentModal(false);
            return res.data;
          })
          .catch((error) => {
            const errorMsg =
              (error &&
                error.response &&
                error.response.data &&
                error.response.data.message) ||
              (error &&
                error.response &&
                error.response.data &&
                error.response.data.error);
            toast.error(
              errorMsg || "There is a an issue while adding the purchase"
            );
            Promise.reject(error);
          });
      }

      // dispatch(createPaymentOutList(paymentDetails));
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
    }
  };

  const emptyRow =
    "table-activities-purchase-preview-data-new font-semibold text-[14px]";
  const totalRow =
    "table-activities-purchase-total-head p-2 text-end text-[12px]";
  const totalText =
    "text-end table-activities-purchase-head uppercase p-2 font-black text-[12px]";
  const paidTotalRow =
    "text-end table-activities-paid-purchase-head uppercase p-2 font-semibold text-[12px]";
  const paidTotalText =
    "table-activities-paid-total-purchase-head p-2 text-end text-[13px]";
  const gstRateRow =
    "capitalize table-activities-purchase-preview-head text-[12px] font-semibold";
  const gstRateFinalRow =
    "capitalize table-sales-invoice-print-total-head text-[12px] font-semibold";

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

  //Calculate totals
  const calculateTotals = (rows) => {
    let quantityCount = 0;
    let discountPrice = 0;
    let taxPrice = 0;

    rows.forEach((row) => {
      quantityCount += parseFloat(row.qty) || 0;
      discountPrice += parseFloat(row.discount) || 0;
      taxPrice += parseFloat(row.tax) || 0;
    });

    return { quantityCount, discountPrice, taxPrice };
  };

  const [totals, setTotals] = React.useState({
    quantityCount: 0,
    discountPrice: 0,
    taxPrice: 0,
  });

  useEffect(() => {
    if (purchaseData && purchaseData.items.length > 0) {
      const total = calculateTotals(purchaseData.items);
      setTotals(total);
    }
  }, [purchaseData]);
  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title>Purchase | Mbook</title>
        </MetaTags>
      </div>

      <Row className="border-solid rounded-sm">
        <Col md={24} lg={24} sm={24} xs={24} xl={24} xxl={24}>
          <Row>
            <Col md={24} lg={24} sm={24} xs={24} xl={24} xxl={24}>
              <Row>
                <Col
                  md={24}
                  lg={24}
                  sm={24}
                  xs={24}
                  xl={24}
                  xxl={24}
                  className="bg-[#ffffff]"
                >
                  <div className="font-poppins flex justify-between pl-[20px] pr-[20px] mt-4">
                    <div className="flex">
                      <ArrowLeftOutlined
                        onClick={() => setPageRouting(true)}
                        className="font-bold text-[18px]"
                      />
                      <h1 className="text-[18px] ml-2 mt-2 purchase-label font-semibold">
                        {"Purchase Invoices #"}
                        {purchaseData && purchaseData.prefixName !== undefined
                          ? purchaseData.prefixName +
                            purchaseData.purchaseinvoiceNo
                          : purchaseData.purchaseinvoiceNo}
                      </h1>
                      {billStatus !== undefined ? (
                        <Badge
                          className={
                            billStatus === 1
                              ? "bg-[#edf6ef] font-label text-[12px] capitalize font-semibold rounded-md text-[#49a563] h-[30px] mt-1 p-2 ml-4"
                              : billStatus === 2
                              ? "bg-[#ffe5e3] font-label text-[12px] capitalize font-semibold rounded-md text-[#e74c3c] h-[30px] mt-1 p-2 ml-4"
                              : "bg-[#f5f5f5] font-label text-[12px] capitalize font-semibold rounded-md text-[#f1c40f] h-[30px] mt-1 p-2 ml-4"
                          }
                        >
                          {billStatusName}
                        </Badge>
                      ) : (
                        ""
                      )}
                    </div>

                    <div className="flex">
                      <Tooltip
                        title="Edit Purchase Details"
                        placement="left"
                        rootClassName="text-[10px]"
                      >
                        <div
                          onClick={() => {
                            history.push({
                              pathname: "/create-purchase-invoice",
                              state: {
                                purchaseInvoice: purchaseData
                                  ? purchaseData
                                  : "",
                                organizationId: userInfoDetails,
                                userId: userId,
                                itemList: itemList,
                                mode: "update",
                              },
                            });
                          }}
                          className="border flex rounded-md justify-between  pl-3 pr-2 pt-2 pb-2 ml-3  cursor-pointer"
                        >
                          <FaRegEdit className="text-[18px] font-semibold" />
                        </div>
                      </Tooltip>
                      <Tooltip
                        title="Delete This Purchase"
                        placement="bottom"
                        rootClassName="text-[10px]"
                      >
                        <div
                          onClick={() => setDeletePurchaseModal(true)}
                          className="border border-1 border-red-200 text-[red] rounded-md ml-3 p-2.5 cursor-pointer"
                        >
                          <DeleteOutlined />
                        </div>
                      </Tooltip>
                    </div>
                  </div>
                </Col>
                <Col
                  md={24}
                  lg={24}
                  sm={24}
                  xs={24}
                  xl={24}
                  xxl={24}
                  className="pl-4 pt-4 pb-4 pr-1 bg-[#ffffff]"
                >
                  <Row
                    className={
                      media === "md" || media === "xs" || media === "sm"
                        ? "flex flex-col"
                        : "flex"
                    }
                  >
                    <Col md={18} lg={18} sm={24} xs={24} xl={18} xxl={18}>
                      <Row>
                        <Col
                          md={6}
                          lg={5}
                          sm={18}
                          xs={18}
                          xl={4}
                          xxl={4}
                          className={
                            media === "md" || media === "xs" || media === "sm"
                              ? "mb-2 pr-3"
                              : "pr-3"
                          }
                        >
                          {loading ? (
                            <Skeleton.Input className="w-[100%]"></Skeleton.Input>
                          ) : (
                            <div
                              style={{
                                fontFamily: "Poppins",
                              }}
                              onClick={handleDownloadPDF}
                              className="cursor-pointer flex border flex pt-2 pb-2 pl-2 pr-4 rounded-md border-1 track-wider text-start lg:text-center xl:text-center"
                            >
                              {downloadLoading ? (
                                <p className="flex">
                                  <Spin className="mr-2" /> Downloading
                                </p>
                              ) : (
                                <div className="flex">
                                  <DownloadOutlined className="text-[16px] mr-3" />{" "}
                                  Download
                                </div>
                              )}
                            </div>
                          )}
                        </Col>
                        <Col
                          md={6}
                          lg={5}
                          sm={18}
                          xs={18}
                          xl={5}
                          xxl={4}
                          className={
                            media === "md" || media === "xs" || media === "sm"
                              ? "mb-2 pr-3"
                              : "pr-3"
                          }
                        >
                          {loading ? (
                            <Skeleton.Input className="w-[100%]"></Skeleton.Input>
                          ) : (
                            <div
                              className="cursor-pointer w-[100%]"
                              onClick={() => {
                                setPurchasePrint(true);
                                setTimeout(() => {
                                  setPurchasePrint(false);
                                }, 4000);
                              }}
                            >
                              <ReactToPrint
                                documentTitle={`${
                                  purchaseData && purchaseData.vendorName
                                }_Purchase_${
                                  purchaseData &&
                                  purchaseData.prefixName !== undefined
                                    ? purchaseData.prefixName +
                                      purchaseData.purchaseinvoiceNo
                                    : purchaseData.purchaseinvoiceNo
                                }.pdf`}
                                pageStyle="@page { size: A4; margin: 5mm }" // Optional custom print styles */}
                                trigger={() => (
                                  <div
                                    // onClick={handlePrintPDF}
                                    style={{
                                      fontFamily: "Poppins",
                                    }}
                                    className=" track-wider flex border pt-2 pb-2 pl-2 pr-4 rounded-md border-1 text-start"
                                  >
                                    {purchasePrint ? (
                                      <p className="flex">
                                        <Spin className="mr-2" /> Loading
                                      </p>
                                    ) : (
                                      <div className="flex">
                                        <PrinterFilled className="cursor-pointer text-[16px] mr-3" />
                                        Print Receipt
                                      </div>
                                    )}
                                  </div>
                                )}
                                delay={1500}
                                content={() => purchaseOrderRef.current}
                              />
                            </div>
                          )}
                        </Col>
                        <Col
                          md={6}
                          lg={5}
                          sm={18}
                          xs={18}
                          xl={4}
                          xxl={4}
                          className={
                            media === "md" || media === "xs" || media === "sm"
                              ? "mb-2 pr-3"
                              : ""
                          }
                        >
                          {loading ? (
                            <Skeleton.Input className="w-[100%]"></Skeleton.Input>
                          ) : (
                            <div className="text-start">
                              <Popover
                                placement="bottomRight"
                                trigger={"click"}
                                content={ledgerStatementList}
                              >
                                <Tooltip
                                  title="Easily perform bulk actions on all your Parties"
                                  placement="left"
                                  rootClassName="text-[10px]"
                                >
                                  <div
                                    style={{
                                      fontFamily: "Poppins",
                                    }}
                                    className="border rounded-sm flex justify-between pl-3 pr-2 pt-2 pb-2 cursor-pointer"
                                  >
                                    <div>
                                      <ShareAltOutlined className="mr-2" />
                                      Share
                                    </div>
                                    <DownOutlined />
                                  </div>
                                </Tooltip>
                              </Popover>
                            </div>
                          )}
                        </Col>
                      </Row>
                    </Col>
                    <Col md={6} lg={6} sm={24} xs={24} xl={6} xxl={6}>
                      <Row
                        className={
                          media === "xs" || media === "sm"
                            ? "flex"
                            : media === "md"
                            ? "flex mt-[-5px]"
                            : "flex justify-end"
                        }
                      >
                        <Col
                          md={22}
                          lg={22}
                          sm={24}
                          xs={24}
                          xl={20}
                          xxl={20}
                          className={
                            media === "xl" || media === "xxl"
                              ? "ml-4"
                              : media === "md" || media === "lg"
                              ? "ml-1"
                              : ""
                          }
                        >
                          <div>
                            {loading ? (
                              <Skeleton.Input
                                style={{
                                  paddingRight: "25px",
                                  marginRight: "25px",
                                  width: "100%",
                                  height: "40px",
                                }}
                              ></Skeleton.Input>
                            ) : (
                              <Button
                                style={{
                                  fontFamily: "Poppins",
                                  display:
                                    purchaseBillStatus &&
                                    purchaseBillStatus.balanceAmount === 0
                                      ? "none"
                                      : purchaseData &&
                                        purchaseData.balanceAmount === 0
                                      ? "none"
                                      : "",
                                }}
                                className={
                                  media === "xs" || media === "sm"
                                    ? "w-[75%] bg-[blueviolet] hover:bg-[#987ab3] p-5 text-[white]"
                                    : media === "xl" || media === "xxl"
                                    ? "bg-[blueviolet] w-[90%] hover:bg-[#987ab3] p-5 text-[white]"
                                    : "bg-[blueviolet] w-[100%] hover:bg-[#987ab3] p-5 text-[white]"
                                }
                                // disabled={
                                //   purchaseData && purchaseData.balanceAmount > 0
                                //     ? false
                                //     : true
                                // }
                                onClick={() => {
                                  setRecordPaymentModal(true);
                                  setPaymentAmount(
                                    purchaseBillStatus &&
                                      purchaseBillStatus.balanceAmount > 0
                                      ? purchaseBillStatus.balanceAmount
                                      : purchaseBillStatus &&
                                        purchaseBillStatus.balanceAmount === 0
                                      ? 0
                                      : purchaseData &&
                                        purchaseData.balanceAmount > 0
                                      ? purchaseData.balanceAmount
                                      : 0
                                  );
                                  setPaymentInNo("");
                                }}
                              >
                                Record Payment Out
                              </Button>
                            )}
                          </div>
                        </Col>
                      </Row>
                    </Col>
                  </Row>
                </Col>

                <Col
                  md={24}
                  lg={24}
                  sm={24}
                  xs={24}
                  xl={24}
                  xxl={24}
                  className={
                    windowDimensions.height >= 600 &&
                    windowDimensions.height < 700
                      ? "add-purchase-main-tab-preview-device"
                      : windowDimensions.height >= 700 &&
                        windowDimensions.height < 800
                      ? "add-purchase-main-large-device"
                      : windowDimensions.height >= 800 &&
                        windowDimensions.height < 900
                      ? "add-purchase-main-extra-large-device"
                      : windowDimensions.height > 900 &&
                        windowDimensions.height < 1000
                      ? "add-purchase-main-extra-extra-large-device"
                      : windowDimensions.height > 1000
                      ? "add-purchase-main-extra-infinite-device"
                      : "add-purchase-invoice-preview-small-main"
                  }
                >
                  <Row className="flex mt-3 mb-3">
                    <Col
                      md={24}
                      lg={24}
                      sm={24}
                      xs={24}
                      xl={24}
                      xxl={24}
                      className="mb-4 pb-6"
                    >
                      <div className={"rounded-md pb-3 mb-3 bg-[#e5e5e5]"}>
                        <Row className="flex justify-center">
                          <Col
                            md={16}
                            sm={24}
                            xs={24}
                            xxl={14}
                            xl={14}
                            lg={16}
                            className={
                              downloadLoading
                                ? "pl-8 pr-16 pt-4 pb-4 border-solid rounded-sm bg-[#ffffff]"
                                : "pl-8 pr-8 pt-4 pb-4 border-solid rounded-sm bg-[#ffffff]"
                            }
                          >
                            <Row
                              // style={{ height: "1123px" }}
                              ref={purchaseOrderRef}
                            >
                              <Col
                                md={24}
                                sm={24}
                                xs={24}
                                xxl={24}
                                xl={24}
                                lg={24}
                                className={downloadLoading ? "" : "mt-2"}
                              >
                                <h1 className="text-[14px] font-semibold uppercase mb-2 party-label">
                                  Purchase Invoice
                                </h1>
                              </Col>
                              <Col
                                style={{
                                  border: "1.5px solid black",
                                }}
                                md={24}
                                sm={24}
                                xs={24}
                                xxl={24}
                                xl={24}
                                lg={24}
                                className={"rounded-sm bg-[#ffffff]"}
                              >
                                <Row>
                                  <Col
                                    md={24}
                                    sm={24}
                                    xs={24}
                                    xxl={24}
                                    xl={24}
                                    lg={24}
                                  >
                                    <Row>
                                      <Col
                                        style={{
                                          borderRight: "1.5px solid black",
                                          width: purchasePrint ? "50%" : "50%",
                                        }}
                                        className="pl-3 pt-3 pb-2 pr-3"
                                      >
                                        {" "}
                                        <div
                                          style={{
                                            fontFamily: "Poppins",
                                          }}
                                          className="w-[100%]"
                                        >
                                          <p className="party-label">
                                            <p className="text-[16px] uppercase font-semibold">
                                              {userOrganisationName
                                                ? userOrganisationName
                                                : ""}
                                            </p>
                                          </p>
                                          <p className="party-label flex">
                                            <p className="text-[13px] font-medium mr-2">
                                              Mobile:
                                            </p>
                                            <p className="text-[13px]">
                                              {purchaseData && userInfoMobile
                                                ? userInfoMobile
                                                : ""}
                                            </p>
                                          </p>
                                          <p className="party-label flex">
                                            <p className="text-[12px] font-black mr-2">
                                              Address:
                                              <span className="ml-1 font-medium capitalize">
                                                {orgAddress &&
                                                orgAddress !== undefined
                                                  ? orgAddress
                                                  : ""}
                                              </span>
                                            </p>
                                          </p>
                                          <p className="party-label flex">
                                            <p className="text-[12px] font-black mr-2">
                                              GSTIN:
                                              <span className="ml-1 font-medium capitalize">
                                                {GSTIN && GSTIN !== undefined
                                                  ? GSTIN
                                                  : ""}
                                              </span>
                                            </p>
                                          </p>
                                        </div>
                                      </Col>
                                      <Col
                                        style={{
                                          // borderBottom: purchasePrint
                                          //   ? "1.5px solid black"
                                          //   : "",
                                          width: purchasePrint ? "50%" : "50%",
                                        }}
                                      >
                                        <Row className="w-[100%] flex justify-between pl-5 pr-5 pt-4 pb-4">
                                          <div className="w-[50%]">
                                            <h1 className="purchase-label text-[13px] font-semibold mr-3">
                                              Purchase No:
                                            </h1>
                                            <p className="mt-[1px] text-[13px] purchase-label">
                                              {purchaseData &&
                                              purchaseData.prefixName !==
                                                undefined
                                                ? "#" +
                                                  purchaseData.prefixName +
                                                  purchaseData.purchaseinvoiceNo
                                                : "#" +
                                                  purchaseData.purchaseinvoiceNo}
                                            </p>
                                          </div>
                                          <div className="w-[50%]">
                                            <h1 className="purchase-label text-[13px] font-semibold mr-3">
                                              Purchase Date:
                                            </h1>
                                            <p className="mt-[1px] text-[13px] purchase-label">
                                              {purchaseData
                                                ? moment(
                                                    purchaseData.purchaseinvoiceDate
                                                  ).format("DD/MM/YYYY")
                                                : ""}
                                            </p>
                                          </div>
                                        </Row>
                                      </Col>
                                    </Row>
                                  </Col>

                                  <Col
                                    md={24}
                                    sm={24}
                                    lg={24}
                                    xl={24}
                                    xxl={24}
                                    xs={24}
                                    style={{
                                      borderTop: "1.5px solid black",
                                      borderLeft: "none",
                                      borderRight: "none",
                                      borderBottom: "1.5px solid black",
                                    }}
                                  >
                                    <div className="p-2">
                                      <h1 className="purchase-label text-[12px] font-darkgray mr-3 uppercase">
                                        Bill From
                                      </h1>
                                      <p className="mt-[1px] text-[14px] uppercase purchase-label font-semibold">
                                        {purchaseData
                                          ? purchaseData.vendorName
                                          : ""}
                                      </p>
                                      <p className="mt-[1px] text-[12px] capitalize purchase-label">
                                        Address:{" "}
                                        {purchaseInvoiceVendorAddress
                                          ? purchaseInvoiceVendorAddress.address1 +
                                            ", " +
                                            purchaseInvoiceVendorAddress.city +
                                            ", " +
                                            purchaseInvoiceVendorAddress.stateName +
                                            " - " +
                                            purchaseInvoiceVendorAddress.pincode
                                          : ""}
                                      </p>
                                      <div className="flex">
                                        <p className="mt-[1px] mr-3 text-[12px] purchase-label">
                                          GSTIN:{" "}
                                          {/* {
                                          purchaseInvoiceVendorAddress.stateName
                                            ? purchaseInvoiceVendorAddress.stateName
                                            : ""} */}
                                        </p>
                                        <p className="mt-[1px] text-[12px] purchase-label">
                                          State:{" "}
                                          {purchaseInvoiceVendorAddress.stateName
                                            ? purchaseInvoiceVendorAddress.stateName
                                            : ""}
                                        </p>
                                      </div>
                                    </div>
                                  </Col>

                                  {/* PO statement */}
                                  <Col
                                    span={24}
                                    className="w-[100%]"
                                    style={{
                                      borderTop: purchasePrint
                                        ? "1.5px solid black"
                                        : "",
                                    }}
                                  >
                                    <table className="table-purchase-preview-serial table-responsive">
                                      <thead>
                                        <tr className="table-activities-head-main">
                                          <th className="w-[5%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            S.No
                                          </th>
                                          <th className="w-[27%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Item Name
                                          </th>
                                          <th className="w-[10%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Qty
                                          </th>
                                          <th className="w-[13%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Rate
                                          </th>
                                          <th className="w-[12%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Discount
                                          </th>
                                          <th className="w-[13%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Tax
                                          </th>
                                          <th className="w-[20%] uppercase text-end table-sales-invoice-print-main-head text-[12px] font-semibold">
                                            Amount
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody className="mb-8">
                                        {purchaseData &&
                                        purchaseData.items &&
                                        purchaseData.items.length > 0
                                          ? purchaseData.items.map(
                                              (data, index) => {
                                                const serialNoSelected =
                                                  data.serialDetails &&
                                                  data.serialDetails.length > 0
                                                    ? data.serialDetails
                                                        // .filter(
                                                        //   (data) =>
                                                        //     data.isChecked ===
                                                        //     true
                                                        // )
                                                        .map(
                                                          (data) =>
                                                            data.serialNo
                                                        )
                                                        .join(", ")
                                                    : "";
                                                return (
                                                  <tr
                                                    key={index}
                                                    className={
                                                      "w-[100%] table-purchase-invoice-preview-row-new"
                                                    }
                                                    // style={{
                                                    //   max-height: "18px",
                                                    // }}
                                                  >
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "table-activities-main-purchase-preview-data-new text-[12px] pr-3 pl-1"
                                                          : "table-activities-main-purchase-preview-data-new text-[13px]"
                                                      }
                                                    >
                                                      {index + 1}
                                                    </td>
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "table-activities-main-purchase-preview-data-new text-[12px] pr-3 pl-1"
                                                          : "table-activities-main-purchase-preview-data-new text-[13px]"
                                                      }
                                                    >
                                                      <p className="text-[black] text-start">
                                                        {data.itemName}
                                                      </p>
                                                      {data.serialDetails &&
                                                      data.serialDetails
                                                        .length > 0 ? (
                                                        <p className="font-label text-start text-[11px] flex flex-col font-medium">
                                                          Serial No:{" "}
                                                          <p className="text-[11px] font-medium">
                                                            {serialNoSelected}
                                                          </p>
                                                        </p>
                                                      ) : (
                                                        ""
                                                      )}
                                                      <p className="font-label text-start text-[#5a5a5a] text-[12px] font-medium">
                                                        {data.description
                                                          ? data.description
                                                          : ""}
                                                      </p>
                                                    </td>
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "text-[black] table-activities-main-purchase-preview-data-new text-[11px] pr-3 pl-1 text-end"
                                                          : "text-[black] table-activities-main-purchase-preview-data-new text-[12px] text-end"
                                                      }
                                                    >
                                                      {data.qty
                                                        ? data.qty + " PCS"
                                                        : 0 + " PCS"}
                                                    </td>

                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "text-[black] table-activities-main-purchase-preview-data-new text-[11px] pr-3 pl-1 text-end"
                                                          : "text-[black] table-activities-main-purchase-preview-data-new text-[12px] text-end"
                                                      }
                                                    >
                                                      {data &&
                                                      (data.priceofitem !=
                                                        null ||
                                                        data.priceofitem !=
                                                          undefined)
                                                        ? formatAmount(
                                                            parseFloat(
                                                              data.priceofitem
                                                            )
                                                          )
                                                        : // ? data.priceofitem.toLocaleString(
                                                          //     "en-IN"
                                                          //   )
                                                          ""}
                                                    </td>
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "table-activities-main-purchase-preview-data-new text-[11px] pr-3 pl-1 text-end"
                                                          : "table-activities-main-purchase-preview-data-new text-[12px] text-end"
                                                      }
                                                    >
                                                      <p className="text-[black] mt-1">
                                                        {" "}
                                                        {data &&
                                                        (data.discount !=
                                                          null ||
                                                          data.discount !=
                                                            undefined)
                                                          ? formatAmount(
                                                              parseFloat(
                                                                data.discount
                                                              )
                                                            )
                                                          : // ? data.discount.toLocaleString(
                                                            //     "en-IN"
                                                            //   )
                                                            ""}
                                                      </p>
                                                      <p className="text-[11px] text-[#5a5a5a]">
                                                        (
                                                        {data.discountPercentage !==
                                                        ""
                                                          ? data.discountPercentage +
                                                            "%"
                                                          : "0%"}
                                                        )
                                                      </p>
                                                    </td>
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "table-activities-main-purchase-preview-data-new text-[11px] pr-3 pl-1 text-end"
                                                          : "table-activities-main-purchase-preview-data-new text-[12px] text-end"
                                                      }
                                                    >
                                                      <p className="mt-1 text-[black] ">
                                                        {data &&
                                                        (data.tax != null ||
                                                          data.tax != undefined)
                                                          ? formatAmount(
                                                              parseFloat(
                                                                data.tax
                                                              )
                                                            )
                                                          : // ? data.tax.toLocaleString(
                                                            //     "en-IN"
                                                            //   )
                                                            ""}
                                                      </p>

                                                      <p className="text-[11px] text-[#5a5a5a]">
                                                        ({" "}
                                                        {data.taxPercentageName !==
                                                          "" &&
                                                        data.taxPercentageName !==
                                                          null
                                                          ? data.taxPercentageName +
                                                            "%"
                                                          : "0%"}
                                                        )
                                                      </p>
                                                    </td>
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "text-[black] table-purchase-main-preview-items-print-data-new  text-[11px] pr-3 pl-1 text-end"
                                                          : "text-[black] table-purchase-main-preview-items-print-data-new  text-[12px] text-end"
                                                      }
                                                    >
                                                      {data &&
                                                      (data.amount != null ||
                                                        data.amount !=
                                                          undefined)
                                                        ? formatAmount(
                                                            parseFloat(
                                                              data.amount
                                                            )
                                                          )
                                                        : // ? data.amount.toLocaleString(
                                                          //     "en-IN"
                                                          //   )
                                                          ""}
                                                    </td>
                                                  </tr>
                                                );
                                              }
                                            )
                                          : ""}
                                        {/* // Fill empty rows if less than 10 */}
                                        {Array.from({
                                          length:
                                            10 - purchaseData?.items?.length ||
                                            0,
                                        }).map((_, i) => (
                                          <tr
                                            key={`empty-${i}`}
                                            style={{
                                              height:
                                                purchaseData?.items?.length ===
                                                  1 && purchasePrint == true
                                                  ? "41px"
                                                  : purchaseData?.items
                                                      ?.length === 2 &&
                                                    purchasePrint == true
                                                  ? "35px"
                                                  : purchaseData?.items
                                                      ?.length === 3 &&
                                                    purchasePrint == true
                                                  ? "25px"
                                                  : purchaseData?.items
                                                      ?.length === 4 &&
                                                    purchasePrint == true
                                                  ? "23px"
                                                  : purchaseData?.items
                                                      ?.length === 5 &&
                                                    purchasePrint == true
                                                  ? "21px"
                                                  : purchaseData?.items
                                                      ?.length === 6 &&
                                                    purchasePrint == true
                                                  ? "19px"
                                                  : purchaseData?.items
                                                      ?.length === 7 &&
                                                    purchasePrint == true
                                                  ? "17px"
                                                  : purchaseData?.items
                                                      ?.length === 8 &&
                                                    purchasePrint == true
                                                  ? "15px"
                                                  : purchaseData?.items
                                                      ?.length === 9 &&
                                                    purchasePrint == true
                                                  ? "13px"
                                                  : purchaseData?.items
                                                      ?.length >= 10 &&
                                                    purchasePrint == true
                                                  ? "11px"
                                                  : purchaseData?.items
                                                      ?.length === 1
                                                  ? "45px"
                                                  : purchaseData?.items
                                                      ?.length === 2
                                                  ? "35px"
                                                  : purchaseData?.items
                                                      ?.length === 3
                                                  ? "27px"
                                                  : purchaseData?.items
                                                      ?.length === 4
                                                  ? "25px"
                                                  : purchaseData?.items
                                                      ?.length === 5
                                                  ? "23px"
                                                  : purchaseData?.items
                                                      ?.length === 6
                                                  ? "21px"
                                                  : purchaseData?.items
                                                      ?.length === 7
                                                  ? "19px"
                                                  : purchaseData?.items
                                                      ?.length === 8
                                                  ? "17px"
                                                  : purchaseData?.items
                                                      ?.length === 9
                                                  ? "15px"
                                                  : "13px",
                                            }}
                                          >
                                            <td className={emptyRow}>{""}</td>
                                            <td className={emptyRow}>{""}</td>
                                            <td className={emptyRow}>{""}</td>
                                            <td className={emptyRow}>{""}</td>
                                            <td className={emptyRow}>{""}</td>
                                            <td className={emptyRow}>{""}</td>
                                          </tr>
                                        ))}

                                        {purchaseData &&
                                        purchaseData.discountAmount > 0 &&
                                        purchaseData.displayAfterTax ===
                                          true ? (
                                          <tr
                                            style={{
                                              // borderTop: "1.5px solid black",

                                              borderRight: "none",
                                            }}
                                            className="font-semibold"
                                          >
                                            <td className="table-activities-purchase-preview-data-new font-normal text-[13px]">
                                              {""}
                                            </td>
                                            <td
                                              style={{
                                                fontStyle: "italic",
                                              }}
                                              className={
                                                downloadLoading
                                                  ? "text-end table-activities-purchase-preview-data-new font-normal text-[11px]"
                                                  : "text-end table-activities-purchase-preview-data-new font-normal text-[12px]"
                                              }
                                            >
                                              Discount
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[13px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[13px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[13px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[13px]">
                                              {"-"}
                                            </td>
                                            <td
                                              className={
                                                downloadLoading
                                                  ? "text-end table-purchase-invoice-print-preview-head font-normal text-[11px]"
                                                  : "text-end table-purchase-invoice-print-preview-head font-normal text-[13px]"
                                              }
                                            >
                                              <p className="">
                                                {purchaseData &&
                                                purchaseData.discountAmount > 0
                                                  ? "- ₹ " +
                                                    formatAmount(
                                                      parseFloat(
                                                        purchaseData.discountAmount
                                                      )
                                                    )
                                                  : "- ₹ 0.00"}
                                              </p>
                                            </td>
                                          </tr>
                                        ) : (
                                          ""
                                        )}

                                        {purchaseData &&
                                        purchaseData.autoroundoffamount !==
                                          "" ? (
                                          <tr
                                            style={{
                                              // borderTop: "1.5px solid black",

                                              borderRight: "none",
                                            }}
                                            className="font-semibold"
                                          >
                                            <td className="table-activities-purchase-preview-data-new font-normal text-[13px]">
                                              {""}
                                            </td>
                                            <td
                                              style={{
                                                fontStyle: "italic",
                                              }}
                                              className={
                                                downloadLoading
                                                  ? "text-end table-activities-purchase-preview-data-new font-normal text-[11px]"
                                                  : "text-end table-activities-purchase-preview-data-new font-normal text-[12px]"
                                              }
                                            >
                                              Round off Value
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td
                                              className={
                                                downloadLoading
                                                  ? "text-end table-purchase-invoice-print-preview-head font-normal text-[11px]"
                                                  : "text-end table-purchase-invoice-print-preview-head font-normal text-[13px]"
                                              }
                                            >
                                              <div className="flex justify-end">
                                                <p>
                                                  {purchaseData.isautoroundoffadd &&
                                                  purchaseData.isautoroundoffadd ==
                                                    true
                                                    ? "(+)"
                                                    : purchaseData.isautoroundoffreduce &&
                                                      purchaseData.isautoroundoffreduce ==
                                                        true
                                                    ? "(-)"
                                                    : ""}
                                                </p>

                                                <p className="ml-1">
                                                  {purchaseData &&
                                                  purchaseData.autoroundoffamount
                                                    ? "₹ " +
                                                      purchaseData.autoroundoffamount.toLocaleString(
                                                        "en-IN"
                                                      )
                                                    : "₹ " + 0}
                                                </p>
                                              </div>
                                            </td>
                                          </tr>
                                        ) : (
                                          ""
                                        )}
                                        {purchaseData &&
                                        purchaseData.charges &&
                                        purchaseData.charges.length > 0 ? (
                                          <tr
                                            style={{
                                              // borderTop: "1.5px solid black",

                                              borderRight: "none",
                                            }}
                                            className="font-semibold"
                                          >
                                            <td className="table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {""}
                                            </td>
                                            <td
                                              style={{
                                                fontStyle: "italic",
                                              }}
                                              className={
                                                downloadLoading
                                                  ? "text-end table-activities-purchase-preview-data-new font-normal text-[11px]"
                                                  : "text-end table-activities-purchase-preview-data-new font-normal text-[12px]"
                                              }
                                            >
                                              Additonal Charges
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td
                                              className={
                                                downloadLoading
                                                  ? "text-end table-purchase-invoice-print-preview-head font-normal text-[11px]"
                                                  : "text-end table-purchase-invoice-print-preview-head font-normal text-[13px]"
                                              }
                                            >
                                              <p className="ml-1">
                                                {purchaseData &&
                                                purchaseData.charges &&
                                                purchaseData.charges.length > 0
                                                  ? "₹ " +
                                                    purchaseData.charges[0].chargeAmount.toLocaleString(
                                                      "en-IN"
                                                    )
                                                  : "₹ " + 0}
                                              </p>
                                            </td>
                                          </tr>
                                        ) : (
                                          ""
                                        )}

                                        <tr
                                          style={{
                                            borderTop: "1.5px solid black",
                                            borderBottom: "1.5px solid black",
                                            backgroundColor: "#e7e7e7",
                                          }}
                                          className="font-semibold mt-[100px]"
                                        >
                                          <td
                                            className="uppercase table-activities-purchase-head p-2 font-semibold text-[14px]"
                                            // colSpan={2}
                                          >
                                            {""}
                                          </td>
                                          <td className={totalText} colSpan={1}>
                                            {"Total"}
                                          </td>
                                          <td className={totalRow}>
                                            <div className="flex justify-end">
                                              <p
                                                style={{
                                                  fontFamily: "Poppins",
                                                }}
                                                className="ml-1 font-black mt-[1px]"
                                              >
                                                {totals.quantityCount}
                                              </p>
                                            </div>
                                          </td>
                                          <td className={totalText}></td>

                                          <td className={totalRow}>
                                            {" "}
                                            <div className="flex justify-end">
                                              <p>₹</p>
                                              <p
                                                style={{
                                                  fontFamily: "Poppins",
                                                }}
                                                className="ml-1 font-black mt-[1px]"
                                              >
                                                {totals && totals.discountPrice
                                                  ? parseFloat(
                                                      totals.discountPrice
                                                    ).toFixed(2)
                                                  : "0.00"}
                                              </p>
                                            </div>
                                          </td>
                                          <td className={totalRow}>
                                            <div className="flex justify-end">
                                              <p>₹</p>
                                              <p
                                                style={{
                                                  fontFamily: "Poppins",
                                                }}
                                                className="ml-1 font-black mt-[1px]"
                                              >
                                                {totals && totals.taxPrice
                                                  ? formatAmount(
                                                      parseFloat(
                                                        totals.taxPrice
                                                      )
                                                    )
                                                  : 0}
                                              </p>
                                            </div>
                                          </td>
                                          <td
                                            className={
                                              downloadLoading
                                                ? "table-sales-invoice-print-total-head p-1 text-end text-[11px]"
                                                : "table-sales-invoice-print-total-head p-2 text-end text-[12px]"
                                            }
                                          >
                                            <div className="flex justify-end">
                                              <p>₹</p>
                                              <p
                                                style={{
                                                  fontFamily: "Poppins",
                                                }}
                                                className="ml-1 font-black mt-[1px]"
                                              >
                                                {purchaseData &&
                                                purchaseData.totalAmount &&
                                                purchaseData.autoroundoff ===
                                                  true
                                                  ? Math.round(
                                                      parseFloat(
                                                        purchaseData.totalAmount
                                                      )
                                                    )
                                                  : purchaseData &&
                                                    purchaseData.totalAmount &&
                                                    purchaseData.autoroundoff ===
                                                      false
                                                  ? formatAmount(
                                                      parseFloat(
                                                        purchaseData.totalAmount
                                                      )
                                                    )
                                                  : "0.00"}
                                              </p>
                                            </div>
                                          </td>
                                        </tr>
                                        <tr
                                          style={{
                                            borderTop: "1.5px solid black",
                                            // borderBottom: "1.5px solid black",
                                          }}
                                          className="font-semibold"
                                        >
                                          <td
                                            className="uppercase table-activities-paid-purchase-head p-2 font-semibold text-[14px]"
                                            colSpan={1}
                                          >
                                            {""}
                                          </td>
                                          <td
                                            className={paidTotalRow}
                                            colSpan={1}
                                          >
                                            {"Paid Amount"}
                                          </td>
                                          <td className={paidTotalRow}></td>
                                          <td className={paidTotalRow}></td>

                                          <td className="table-activities-paid-purchase-head p-2 text-end"></td>
                                          <td className="table-activities-paid-purchase-head p-2 text-end"></td>
                                          <td className={paidTotalText}>
                                            <div className="flex justify-end">
                                              <p>₹</p>
                                              <p
                                                style={{
                                                  fontFamily: "Poppins",
                                                }}
                                                className="mt-[1px] ml-1 font-black"
                                              >
                                                {purchaseData &&
                                                purchaseData.amountreceived !==
                                                  0 &&
                                                purchaseData.autoroundoff ===
                                                  true
                                                  ? Math.round(
                                                      parseFloat(
                                                        purchaseData.amountreceived
                                                      )
                                                    )
                                                  : purchaseData &&
                                                    purchaseData.amountreceived !==
                                                      0 &&
                                                    purchaseData.autoroundoff ===
                                                      false
                                                  ? formatAmount(
                                                      parseFloat(
                                                        purchaseData.amountreceived
                                                      )
                                                    )
                                                  : "0.00"}
                                                {/* {purchaseData &&
                                                purchaseData.amountreceived
                                                  ? parseFloat(
                                                      purchaseData.amountreceived
                                                    ).toFixed(2)
                                                  : "0.00"} */}
                                              </p>
                                            </div>
                                          </td>
                                        </tr>
                                      </tbody>
                                    </table>
                                  </Col>
                                </Row>
                              </Col>
                              <Col
                                md={24}
                                sm={24}
                                xs={24}
                                xxl={24}
                                xl={24}
                                lg={24}
                                style={{
                                  border: "1.5px solid black",
                                }}
                                className="mt-3"
                              >
                                <table className="table-purchase-preview-serial table-responsive">
                                  <thead>
                                    <tr className="table-activities-preview-head-main">
                                      <th
                                        colspan="1"
                                        className={
                                          downloadLoading
                                            ? "w-[5%] text-[black] uppercase table-activities-purchase-head p-1 text-[11px] font-semibold"
                                            : "w-[5%] text-[black] uppercase table-activities-purchase-head text-[12px] font-semibold"
                                        }
                                      >
                                        HSN/SAC
                                      </th>
                                      <th
                                        colspan="1"
                                        className={
                                          downloadLoading
                                            ? "w-[15%] text-[black] capitalize table-activities-purchase-head p-1 text-[11px] font-semibold"
                                            : "w-[15%] text-[black] capitalize table-activities-purchase-head text-[12px] font-semibold"
                                        }
                                      >
                                        Taxable Value
                                      </th>
                                      {stateId !==
                                      purchaseInvoiceVendorAddress.state ? (
                                        <th
                                          colspan="2"
                                          className={
                                            downloadLoading
                                              ? "w-[13%] table-activities-purchase-preview-head text-[11px] p-1 font-semibold"
                                              : "w-[13%] table-activities-purchase-preview-head text-[12px] p-2 font-semibold"
                                          }
                                        >
                                          IGST
                                        </th>
                                      ) : (
                                        <th
                                          colspan="2"
                                          className={
                                            downloadLoading
                                              ? "w-[13%] table-activities-purchase-preview-head text-[11px] p-1 font-semibold"
                                              : "w-[13%] table-activities-purchase-preview-head text-[12px] p-2 font-semibold"
                                          }
                                        >
                                          CGST
                                        </th>
                                      )}
                                      {stateId !==
                                      purchaseInvoiceVendorAddress.state ? (
                                        ""
                                      ) : (
                                        <th
                                          colspan="2"
                                          className={
                                            downloadLoading
                                              ? "w-[17%] table-activities-purchase-preview-head text-[11px] p-1 font-semibold"
                                              : "w-[17%] table-activities-purchase-preview-head text-[12px] p-2 font-semibold"
                                          }
                                        >
                                          SGST
                                        </th>
                                      )}
                                      <th
                                        colspan="1"
                                        className={
                                          downloadLoading
                                            ? "w-[20%] capitalize table-sales-invoice-print-total-head p-1 text-[11px] font-semibold"
                                            : "w-[20%] capitalize table-sales-invoice-print-total-head text-[12px] font-semibold"
                                        }
                                      >
                                        Total Tax Amount
                                      </th>
                                    </tr>
                                    <tr className="table-activities-preview-head-main">
                                      <th className={gstRateRow}>{""}</th>
                                      <th className={gstRateRow}>{""}</th>
                                      <th className={gstRateRow}>Rate</th>
                                      <th className={gstRateRow}>Amount</th>
                                      {stateId !==
                                      purchaseInvoiceVendorAddress.state ? (
                                        ""
                                      ) : (
                                        <th className={gstRateRow}>Rate</th>
                                      )}
                                      {stateId !==
                                      purchaseInvoiceVendorAddress.state ? (
                                        ""
                                      ) : (
                                        <th className={gstRateRow}>Amount</th>
                                      )}
                                      <th className={gstRateFinalRow}>{""}</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {purchaseData &&
                                    purchaseData.items &&
                                    purchaseData.items.length > 0 &&
                                    stateId !==
                                      purchaseInvoiceVendorAddress.state &&
                                    combinedTaxes &&
                                    combinedTaxes.length > 0
                                      ? combinedTaxes.map((data, index) => {
                                          const taxableValue =
                                            data.discount !== "" &&
                                            data.discount > 0
                                              ? formatAmount(
                                                  parseFloat(
                                                    data.priceofitem -
                                                      data.discount
                                                  )
                                                )
                                              : formatAmount(
                                                  parseFloat(data.priceofitem)
                                                );

                                          const taxPercentage =
                                            data.taxPercentageName !== ""
                                              ? parseFloat(
                                                  data.taxPercentageName
                                                )
                                              : 0;
                                          const taxPercentageValue =
                                            data.tax !== ""
                                              ? formatAmount(
                                                  parseFloat(data.tax)
                                                )
                                              : 0;
                                          const totalTaxValue =
                                            data.tax !== ""
                                              ? formatAmount(
                                                  parseFloat(data.tax)
                                                )
                                              : 0;
                                          return (
                                            <tr
                                              key={index}
                                              className={
                                                "table-purchase-invoice-preview-row-new"
                                              }
                                            >
                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1"
                                                    : "table-activities-purchase-invoice-tax-preview-data text-[12px]"
                                                }
                                              >
                                                {data.hsnCode
                                                  ? data.hsnCode
                                                  : ""}
                                              </td>
                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
                                                    : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                }
                                              >
                                                {taxableValue}
                                              </td>

                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
                                                    : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                }
                                              >
                                                {taxPercentage
                                                  ? taxPercentage + " %"
                                                  : 0 + " %"}
                                              </td>

                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
                                                    : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                }
                                              >
                                                {taxPercentageValue
                                                  ? taxPercentageValue
                                                  : 0}
                                              </td>
                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-purchase-preview-print-data text-[12px] pr-3 pl-1 text-end"
                                                    : "table-purchase-preview-print-data text-[12px] text-end"
                                                }
                                              >
                                                <div className="flex justify-end">
                                                  <p className="ml-1">
                                                    ₹{" "}
                                                    <span
                                                      style={{
                                                        fontFamily: "Poppins",
                                                      }}
                                                    >
                                                      {" "}
                                                      {totalTaxValue
                                                        ? totalTaxValue
                                                        : 0}
                                                    </span>
                                                  </p>
                                                </div>
                                              </td>
                                            </tr>
                                          );
                                        })
                                      : purchaseData &&
                                        purchaseData.items &&
                                        purchaseData.items.length > 0 &&
                                        stateId ===
                                          purchaseInvoiceVendorAddress.state &&
                                        combinedTaxes &&
                                        combinedTaxes.length > 0
                                      ? combinedTaxes.map((data, index) => {
                                          const taxableValue =
                                            data.discount !== "" &&
                                            data.discount > 0
                                              ? formatAmount(
                                                  parseFloat(
                                                    data.priceofitem -
                                                      data.discount
                                                  )
                                                )
                                              : formatAmount(
                                                  parseFloat(data.priceofitem)
                                                );
                                          const taxPercentage =
                                            data.taxPercentageName !== ""
                                              ? parseFloat(
                                                  data.taxPercentageName / 2
                                                )
                                              : 0;
                                          const taxPercentageValue =
                                            data.tax !== ""
                                              ? formatAmount(
                                                  parseFloat(data.tax / 2)
                                                )
                                              : 0;
                                          const totalTaxValue =
                                            data.tax !== ""
                                              ? formatAmount(
                                                  parseFloat(data.tax)
                                                )
                                              : 0;
                                          return (
                                            <tr
                                              key={index}
                                              className={
                                                "table-purchase-invoice-preview-row-new"
                                              }
                                            >
                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1"
                                                    : "table-activities-purchase-invoice-tax-preview-data text-[12px]"
                                                }
                                              >
                                                {data.hsnCode
                                                  ? data.hsnCode
                                                  : ""}
                                              </td>
                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
                                                    : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                }
                                              >
                                                {taxableValue}
                                              </td>

                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
                                                    : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                }
                                              >
                                                {taxPercentage
                                                  ? taxPercentage + " %"
                                                  : 0 + " %"}
                                              </td>

                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
                                                    : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                }
                                              >
                                                {taxPercentageValue
                                                  ? taxPercentageValue
                                                  : 0}
                                              </td>
                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
                                                    : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                }
                                              >
                                                {taxPercentage
                                                  ? taxPercentage + " %"
                                                  : 0 + " %"}
                                              </td>
                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
                                                    : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                }
                                              >
                                                {taxPercentageValue
                                                  ? taxPercentageValue
                                                  : 0}
                                              </td>
                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-purchase-preview-print-data text-[12px] pr-3 pl-1 text-end"
                                                    : "table-purchase-preview-print-data text-[12px] text-end"
                                                }
                                              >
                                                <div className="flex justify-end">
                                                  <p className="ml-1">
                                                    ₹{" "}
                                                    <span
                                                      style={{
                                                        fontFamily: "Poppins",
                                                      }}
                                                    >
                                                      {" "}
                                                      {totalTaxValue
                                                        ? totalTaxValue
                                                        : 0}
                                                    </span>
                                                  </p>
                                                </div>
                                              </td>
                                            </tr>
                                          );
                                        })
                                      : ""}
                                  </tbody>
                                </table>
                              </Col>
                              <Col
                                md={24}
                                sm={24}
                                xs={24}
                                xxl={24}
                                xl={24}
                                lg={24}
                                style={{
                                  border: "1.5px solid black",
                                }}
                                className="mt-3"
                              >
                                <Row className="">
                                  <Col
                                    md={24}
                                    sm={24}
                                    xs={24}
                                    xxl={24}
                                    xl={24}
                                    lg={24}
                                    style={{
                                      width: purchasePrint ? "100%" : "",
                                      borderBottom: purchasePrint
                                        ? "1.5px solid black"
                                        : "1.5px solid black",
                                      padding: "10px",
                                    }}
                                  >
                                    <div className="purchase-label">
                                      <h1
                                        className={
                                          downloadLoading
                                            ? "font-black text-start text-[11px]"
                                            : "font-black text-start text-[13px]"
                                        }
                                      >
                                        Total Amount (in words)
                                      </h1>
                                      <h1
                                        className={
                                          downloadLoading
                                            ? "font-medium text-[11px] text-start"
                                            : "font-medium text-[13px] text-start"
                                        }
                                      >
                                        {purchaseData &&
                                        purchaseData.totalAmount
                                          ? toWords.convert(
                                              purchaseData.totalAmount,
                                              {
                                                currency: true,
                                                ignoreDecimal: true,
                                              }
                                            )
                                          : ""}
                                      </h1>
                                    </div>
                                  </Col>
                                  <Col
                                    md={24}
                                    sm={24}
                                    xs={24}
                                    xxl={24}
                                    xl={24}
                                    lg={24}
                                  >
                                    <Row
                                      className={
                                        downloadLoading || purchasePrint
                                          ? "flex"
                                          : "flex"
                                      }
                                    >
                                      <Col
                                        style={{
                                          borderRight: purchasePrint
                                            ? "1.5px solid black"
                                            : "1.5px solid black",
                                          width: "50%",
                                        }}
                                        className="p-2"
                                      >
                                        <div className="w-[100%] purchase-label">
                                          <h1
                                            className={"font-black text-[13px]"}
                                          >
                                            Notes
                                          </h1>
                                          <p className={"text-[13px]"}>
                                            {purchaseData
                                              ? purchaseData.notes
                                              : ""}
                                          </p>
                                        </div>
                                        <div className="w-[100%] purchase-label mt-2">
                                          <h1
                                            className={"font-black text-[13px]"}
                                          >
                                            Terms and Conditions
                                          </h1>
                                          <p className={"text-[13px]"}>
                                            {purchaseData
                                              ? purchaseData.termsandconditions
                                              : ""}
                                          </p>
                                        </div>
                                      </Col>
                                      <Col
                                        className="p-2 flex justify-end"
                                        style={{
                                          width: "50%",
                                        }}
                                      >
                                        {" "}
                                        <div className="purchase-label mt-1">
                                          {purchaseData &&
                                          purchaseData.authorizedsignatur !==
                                            undefined ? (
                                            <Image
                                              height={20}
                                              width={130}
                                              src={
                                                purchaseData &&
                                                purchaseData.authorizedsignatur
                                              }
                                              preview={false}
                                            />
                                          ) : (
                                            ""
                                          )}
                                          <h1 className={"mt-1 text-[14px]"}>
                                            {"Authorized Signatory For"}
                                          </h1>
                                          <p
                                            className={
                                              "text-[14px] uppercase font-semibold"
                                            }
                                          >
                                            {userOrganisationName
                                              ? userOrganisationName
                                              : ""}
                                          </p>
                                        </div>
                                      </Col>
                                    </Row>
                                  </Col>
                                </Row>
                              </Col>
                            </Row>
                          </Col>
                        </Row>
                      </div>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Col>

            {/* Parties input section with bulk actions */}
          </Row>
        </Col>
      </Row>

      <Modal
        open={pageRouting}
        onOk={() => {
          setPageRouting(false);
          history.push("/purchase-invoice");
        }}
        closeIcon
        maskClosable={false}
        rootClassName="p-15 h-[300px]"
        okText={"Yes, Leave"}
        cancelText={"No, Stay"}
        onCancel={() => setPageRouting(false)}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div className="text-center flex justify-center">
            <div className="mr-3">
              <OkBtn />
            </div>
            <CancelBtn />
          </div>
        )}
        width={500}
      >
        <div className="text-center w-[100%]">
          <ExclamationCircleOutlined className="mb-2 text-center text-[#f1c40f] font-bold text-[44px]" />
          <h1 className="text-center text-[18px] font-bold">
            Are you sure you want to leave this page?
          </h1>
          <p className="text-center text-[14px] mt-2">
            All unsaved changes will be lost!
          </p>
        </div>
      </Modal>

      {/* Delete purchase modal */}

      <Modal
        open={deletePurchaseModal}
        onOk={() => {
          deletePurchaseInvoices();
        }}
        closeIcon
        maskClosable={false}
        okText={`Delete Purchase Invoice`}
        cancelText={"Cancel"}
        okType="danger"
        okButtonProps={{
          disabled: isButtonDisabled ? true : false,
        }}
        onCancel={() => setDeletePurchaseModal(false)}
        height={300}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div className="text-center flex justify-center">
            <CancelBtn />
            <div className="ml-3">
              <OkBtn />
            </div>
          </div>
        )}
      >
        <div className="text-center w-[100%] p-7">
          <ExclamationCircleOutlined className="mb-2 text-center text-[#f1c40f] font-bold text-[44px]" />
          <h1
            style={{
              fontFamily: "Poppins",
              fontSize: "14px",
            }}
            className="text-center text-[20px] font-bold"
          >
            Are you sure you want to delete these purchase?
          </h1>
          <p
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
            className="text-center text-[14px] mt-2"
          >
            The selected purchase will be deleted from the purchase Inventory.
            Once deleted you will not be able to restore these purchase.
          </p>
        </div>
      </Modal>
      <Modal
        open={recordPaymentModal}
        onOk={() => {
          createPaymentOutApi();
        }}
        closeIcon
        maskClosable={false}
        title={<span className="font-label">Record Payment Out</span>}
        cancelText={"Cancel"}
        // okType="danger"
        okText={"Save"}
        okButtonProps={{
          disabled: paymentButtonDisabled ? true : false,
        }}
        onCancel={() => setRecordPaymentModal(false)}
        height={300}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div className="flex justify-end">
            <CancelBtn />
            <div className="ml-3">
              <OkBtn />
            </div>
          </div>
        )}
      >
        <Divider style={{ width: "110%", marginLeft: "-24px" }} />
        <Col md={24} xl={24} xxl={24} sm={24} lg={24} xs={24}>
          <Row className={""}>
            <Col
              md={24}
              xl={24}
              xxl={24}
              sm={24}
              lg={24}
              xs={24}
              className="pr-3"
            >
              <Typography className="input-label text-[12px] mb-[-4px]">
                Enter Payment Amount <p className="text-[red] ml-1">*</p>
              </Typography>
              <Input
                name="paymentAmount"
                value={paymentAmount}
                onChange={handlePaymentAmountChange}
                placeholder="0"
                prefix={"₹"}
                // disabled={updatedPaymentData !== undefined ? true : false}
                className="p-2"
                // style={{
                //   fontFamily: "Poppins",
                // }}
              />
              <p className="text-[red] text-[12px] mt-1">
                {simpleValidator.current.message(
                  "paymentAmount",
                  paymentAmount,
                  "required"
                )}
              </p>
            </Col>
            <Col
              xl={12}
              xxl={12}
              sm={24}
              lg={12}
              xs={24}
              md={12}
              className="pr-3 mt-2"
            >
              <Typography className="input-label text-[12px] mb-[-2px]">
                Payment Date <p className="text-[red] ml-1">*</p>
              </Typography>
              <DatePicker
                selected={paymentDate}
                className="rounded-md w-[120%] mt-[-3px] border border-1 h-[40px]"
                onChange={(date) => setPaymentDate(date)}
                icon={
                  <BiCalendar
                    //   size={30}
                    className="top-[2px] text-[16px] right-[-30px] text-[#9e9e9e]"
                  />
                }
                style={{
                  fontFamily: "Poppins",
                }}
                showIcon={true}
                placeholderText="Select Date"
              />
              <p className="text-[red] text-[12px] mt-1">
                {simpleValidator.current.message(
                  "paymentDate",
                  paymentDate,
                  "required"
                )}
              </p>
            </Col>
            <Col
              xl={12}
              xxl={12}
              sm={24}
              lg={12}
              xs={24}
              md={12}
              className="pr-4 mt-2 mb-2"
            >
              <Typography className="input-payment-in-label text-[12px] mb-[-4px]">
                Payment Mode <p className="text-[red] ml-1">*</p>
              </Typography>
              <Select
                name="paymentMode"
                value={paymentMode}
                onChange={(e) => {
                  setPaymentMode(e);
                  if (e !== "66c9bd5ab3fca462ca48a87e") {
                    dispatch(
                      loadPartyAccountList({
                        organizationId: userInfoDetails,
                      })
                    );
                  }
                }}
                placeholder="Select Payment Mode"
                style={{
                  fontFamily: "Poppins",
                }}
                options={
                  recordsMetaData ? recordsMetaData.paymentModeOptions : []
                }
                className="w-[100%] h-[40px]"
              />
              <p className="text-[red] text-[12px] mt-1">
                {simpleValidator.current.message(
                  "paymentMode",
                  paymentMode,
                  "required"
                )}
              </p>
            </Col>
            {paymentMode === "Cash" ||
            paymentMode === "66c9bd5ab3fca462ca48a87e" ? (
              ""
            ) : (
              <Col
                xl={12}
                xxl={12}
                sm={24}
                lg={12}
                xs={24}
                md={12}
                className="pr-4 mb-2"
              >
                <Typography className="input-payment-in-label text-[12px] mb-2">
                  Account
                </Typography>
                <Select
                  name="accountList"
                  value={accountList}
                  onChange={(e) => setAccountList(e)}
                  placeholder="Select Account"
                  style={{
                    fontFamily: "Poppins",
                  }}
                  options={partyAccountOptions}
                  className="w-[100%] h-[40px]"
                />
              </Col>
            )}
            <Col
              md={
                !isEmpty(paymentMode) &&
                paymentMode !== "66c9bd5ab3fca462ca48a87e"
                  ? 24
                  : 24
              }
              sm={24}
              lg={
                !isEmpty(paymentMode) &&
                paymentMode !== "66c9bd5ab3fca462ca48a87e"
                  ? 24
                  : 24
              }
              xl={24}
              xxl={24}
              xs={24}
              className="mb-2 mt-1 pr-3"
            >
              <Typography className="input-payment-in-label text-[12px] mb-1">
                Notes
              </Typography>
              <Input.TextArea
                name="description"
                value={paymentInData.description}
                onChange={(e) => handlePaymentChange(e)}
                placeholder="Enter Notes"
                className="p-3"
                style={{
                  fontFamily: "Poppins",
                }}
              />
            </Col>
          </Row>
        </Col>
        <Divider style={{ width: "110%", marginLeft: "-24px" }} />
      </Modal>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        style={{
          fontSize: "12px",
        }}
        pauseOnHover
        theme="dark"
      />
    </React.Fragment>
  );
};

PurchaseInvoiceSelection.propTypes = {
  location: PropTypes.any,
};

export default PurchaseInvoiceSelection;
