/* eslint eqeqeq: "off" */
import React, { useEffect, useRef, useState } from "react";
import MetaTags from "react-meta-tags";
import {
  Col,
  Row,
  Image,
  Modal,
  Tooltip,
  Badge,
  Skeleton,
  Popover,
  Spin,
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
import "./index.css";
import { useHistory } from "react-router";
import moment from "moment";
import PropTypes from "prop-types";
import { isEmpty } from "lodash";
import { useDispatch, useSelector } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import {
  // deleteSalesInvoiceList,
  loadSalesInvoice,
} from "../../store/sales-return/actions";
import { ledgerStatementList } from "./data";
// import html2canvas from "html2canvas";
import { ToWords } from "to-words";
// import jsPDF from "jspdf";
import html2pdf from "html2pdf.js";
import ReactToPrint from "react-to-print-advanced";
import api from "../../helpers";
import { formatAmount } from "../../components/utils";
import { FaRegEdit } from "react-icons/fa";

const SalesInvoiceReturn = (props) => {
  const [loading, setLoading] = useState(false);
  const [salesPrint, setSalesPrint] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const dispatch = useDispatch();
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
  //partys tabs

  const userId = props.location.state ? props.location.state.userId : "";

  const salesInvoiceData =
    props.location && props.location.state
      ? props.location.state.salesInvoice
      : "";

  const billStatus =
    salesInvoiceData &&
    salesInvoiceData.billStatus &&
    salesInvoiceData.billStatus.length > 0
      ? salesInvoiceData.billStatus[0].billStatusNo
      : "";
  const billStatusArray =
    salesInvoiceData &&
    salesInvoiceData.billStatus &&
    salesInvoiceData.billStatus.length > 0
      ? salesInvoiceData.billStatus
      : [];
  const billStatusName =
    salesInvoiceData &&
    salesInvoiceData.billStatus &&
    salesInvoiceData.billStatus.length > 0
      ? salesInvoiceData.billStatus[0].statusName
      : "";
  const salesInvoicePartyAddress =
    salesInvoiceData &&
    salesInvoiceData.partyAddress &&
    salesInvoiceData.partyAddress.length > 0
      ? salesInvoiceData.partyAddress[0]
      : "";

  //api loader
  useEffect(() => {
    dispatch(loadSalesInvoice(purchaseListId));
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 2000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { organization_list = [] } = useSelector((state) => state.Organisation);
  const GSTIN =
    organization_list &&
    organization_list !== undefined &&
    organization_list.gstNumber !== undefined
      ? organization_list.gstNumber
      : "";

  //Reducer state

  const [pageRouting, setPageRouting] = useState(false);
  const history = useHistory();

  //category api integrations
  const [deletePurchaseModal, setDeletePurchaseModal] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  //deletSales Return api integrations
  const deletePurchaseInvoiceDetails = () => {
    setIsButtonDisabled(true);
    setTimeout(() => {
      setIsButtonDisabled(false);
    }, 4000);
    const itemListData = {
      organizationId: userInfoDetails,
      riId: [salesInvoiceData._id],
      deletedBy: !isEmpty(userNameDetails) ? userNameDetails.user._id : "",
    };
    api
      .post("/org/deletesalesreturn", itemListData)
      .then((res) => {
        toast.error("Sales Return deleted successfully");
        dispatch(loadSalesInvoice(purchaseListId));
        setTimeout(() => {
          setDeletePurchaseModal(false);
          history.push("/sales-return");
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
        toast.error(
          errorMsg || "There is a an issue while delete the sales return"
        );
        return Promise.reject(error);
      });
  };

  const items = salesInvoiceData?.items || [];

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

  console.log(uniqueTaxes, "uniqueTaxes");
  console.log(combinedTaxes, "combinedTaxes");

  const toWords = new ToWords();

  // const [downloadLoading, setDownloadLoading] = useState(false);
  const salesInvoiceRef = useRef();
  // const contentRef = useRef();
  const handleDownloadPDF = () => {
    // const input = document.getElementById("pdf-content");

    setDownloadLoading(true);
    setTimeout(() => {
      setDownloadLoading(false);
    }, 3000);
    const content = salesInvoiceRef.current;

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
    //     pdf.addImage(imgData, "PNG", 8, 10, imgWidth, imgHeight);
    //     pdf.save(
    // `${salesInvoiceData && salesInvoiceData.partyName}_Sales_return_${
    //   salesInvoiceData && salesInvoiceData.salesreturninvoiceNo !== ""
    //     ? salesInvoiceData.salesreturninvoiceNo
    //     : salesInvoiceData.salesreturninvoiceNo
    // }.pdf`
    //     );
    //   });
    // }, 1200);
    const opt = {
      margin: 5,
      filename: `${
        salesInvoiceData && salesInvoiceData.partyName
      }_Sales_return_${
        salesInvoiceData && salesInvoiceData.salesreturninvoiceNo !== ""
          ? salesInvoiceData.salesreturninvoiceNo
          : salesInvoiceData.salesreturninvoiceNo
      }.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    html2pdf().set(opt).from(content).save();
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

  //Calculate totals
  const calculateTotals = (rows) => {
    let quantityCount = 0;
    let tax = 0;
    let price = 0;
    let discountPirce = 0;

    rows.forEach((row) => {
      quantityCount += parseFloat(row.qty) || 0;
      price += parseFloat(row.priceofitem) || 0;
      tax += parseFloat(row.tax) || 0;
      discountPirce += parseFloat(row.discount) || 0;
    });

    return { quantityCount, price, tax, discountPirce };
  };

  const [totals, setTotals] = React.useState({
    quantityCount: 0,
    price: 0,
    tax: 0,
    discountPirce: 0,
  });

  useEffect(() => {
    if (salesInvoiceData && salesInvoiceData.items.length > 0) {
      const total = calculateTotals(salesInvoiceData.items);
      setTotals(total);
    }
  }, [salesInvoiceData]);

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

  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title>Sales Return | Mbook</title>
        </MetaTags>
      </div>

      <Row className="border-solid rounded-sm">
        <Col span={24}>
          <Row>
            <Col span={24}>
              <Row>
                <Col
                  span={24}
                  className="bg-[#ffffff] border border-b-1 border-x-0 border-t-0 pb-2"
                >
                  <div className="font-poppins flex justify-between pl-[20px] pr-[20px] mt-2">
                    <div className="flex">
                      <ArrowLeftOutlined
                        onClick={() => setPageRouting(true)}
                        className="font-bold text-[18px]"
                      />
                      <h1
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-[18px] ml-2 mt-1 font-semibold"
                      >
                        {"Sales Return #"}
                        {salesInvoiceData &&
                        salesInvoiceData.salesreturninvoiceNo !== ""
                          ? salesInvoiceData.salesreturninvoiceNo
                          : salesInvoiceData.salesreturninvoiceNo}
                      </h1>
                      {billStatusArray.length > 0 ? (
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
                        title="Edit Sales Return"
                        placement="left"
                        rootClassName="text-[10px]"
                      >
                        <div
                          onClick={() => {
                            history.push({
                              pathname: "/create-sales-return",
                              state: {
                                salesInvoiceData: salesInvoiceData
                                  ? salesInvoiceData
                                  : "",
                                organizationId: userInfoDetails,
                                userId: userId,
                                mode: "Edit",
                                // itemList: itemList,
                              },
                            });
                          }}
                          className="border flex rounded-md justify-between  pl-3 pr-1 pt-1 pb-1 ml-3  cursor-pointer"
                        >
                          <FaRegEdit className="text-[18px]" />
                        </div>
                      </Tooltip>
                      <Tooltip
                        title="Delete This Sales Return"
                        placement="bottom"
                        rootClassName="text-[10px]"
                      >
                        <div
                          onClick={() => setDeletePurchaseModal(true)}
                          className="border border-1 border-red-200 text-[red] rounded-md ml-3 pl-3 pr-3 pt-1 pb-1 cursor-pointer"
                        >
                          <DeleteOutlined />
                        </div>
                      </Tooltip>
                    </div>
                  </div>
                </Col>
                <Col span={24} className="pl-4 pt-4 pb-4 pr-1 bg-[#ffffff]">
                  <Row>
                    <Col md={18} lg={18} sm={24} xs={24} xl={18} xxl={18}>
                      <Row>
                        <Col
                          md={6}
                          lg={5}
                          sm={18}
                          xs={18}
                          xl={4}
                          xxl={4}
                          className="pr-3"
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
                          xl={4}
                          xxl={4}
                          className="pr-3"
                        >
                          {loading ? (
                            <Skeleton.Input className="w-[100%]"></Skeleton.Input>
                          ) : (
                            <div
                              className="cursor-pointer w-[100%]"
                              onClick={() => {
                                setSalesPrint(true);
                                setTimeout(() => {
                                  setSalesPrint(false);
                                }, 4000);
                              }}
                            >
                              <ReactToPrint
                                documentTitle={`${
                                  salesInvoiceData && salesInvoiceData.partyName
                                }_Sales_return_${
                                  salesInvoiceData &&
                                  salesInvoiceData.salesreturninvoiceNo !== ""
                                    ? salesInvoiceData.salesreturninvoiceNo
                                    : salesInvoiceData.salesreturninvoiceNo
                                }.pdf`}
                                pageStyle="@page { size: A4; margin: 5mm }" // Optional custom print styles */}
                                trigger={() => (
                                  <div
                                    style={{
                                      fontFamily: "Poppins",
                                    }}
                                    className=" track-wider flex border pt-2 pb-2 pl-2 pr-4 rounded-md border-1 text-start"
                                  >
                                    {salesPrint ? (
                                      <p className="flex">
                                        <Spin className="mr-2" /> Loading
                                      </p>
                                    ) : (
                                      <div className="flex">
                                        <PrinterFilled className="cursor-pointer text-[16px] mr-3" />
                                        Print PDF
                                      </div>
                                    )}
                                  </div>
                                )}
                                delay={1500}
                                content={() => salesInvoiceRef.current}
                              />
                            </div>
                          )}
                        </Col>
                        <Col md={6} lg={5} sm={18} xs={18} xl={4} xxl={4}>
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
                            <Row ref={salesInvoiceRef}>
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
                                  Sales Return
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
                                          width: salesPrint ? "50%" : "50%",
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
                                            <p className="text-[12px] font-black mr-2">
                                              Mobile:
                                            </p>
                                            <p className="text-[12px]">
                                              {salesInvoiceData &&
                                              userInfoMobile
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
                                          // borderBottom: salesPrint
                                          //   ? "1.5px solid black"
                                          //   : "",
                                          width: salesPrint ? "50%" : "50%",
                                        }}
                                      >
                                        <Row className="w-[100%] flex justify-between pl-5 pr-5 pt-4 pb-4">
                                          <div className="w-[50%]">
                                            <h1 className="purchase-label text-[13px] font-semibold mr-3">
                                              Sales Return No:
                                            </h1>
                                            <p className="mt-[1px] text-[13px] purchase-label">
                                              {salesInvoiceData &&
                                              salesInvoiceData.salesreturninvoiceNo !==
                                                ""
                                                ? "#" +
                                                  salesInvoiceData.salesreturninvoiceNo
                                                : "#" +
                                                  salesInvoiceData.salesreturninvoiceNo}
                                            </p>
                                          </div>
                                          <div className="w-[50%]">
                                            <h1 className="purchase-label text-[13px] font-semibold mr-3">
                                              Sales Return Date:
                                            </h1>
                                            <p className="mt-[1px] text-[13px] purchase-label">
                                              {salesInvoiceData
                                                ? moment(
                                                    salesInvoiceData.salesreturninvoiceDate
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
                                        {salesInvoiceData
                                          ? salesInvoiceData.partyName
                                          : ""}
                                      </p>
                                      <p className="mt-[1px] text-[12px] purchase-label">
                                        Address:{" "}
                                        {salesInvoicePartyAddress
                                          ? salesInvoicePartyAddress.address1 +
                                            ", " +
                                            salesInvoicePartyAddress.city +
                                            ", " +
                                            salesInvoicePartyAddress.stateName +
                                            " - " +
                                            salesInvoicePartyAddress.pincode
                                          : ""}
                                      </p>
                                      <div className="flex">
                                        <p className="mt-[1px] mr-3 text-[12px] purchase-label">
                                          GSTIN:{" "}
                                          {/* {
                                                                      salesInvoicePartyAddress.stateName
                                                                        ? salesInvoicePartyAddress.stateName
                                                                        : ""} */}
                                        </p>
                                        <p className="mt-[1px] text-[12px] purchase-label">
                                          State:{" "}
                                          {salesInvoicePartyAddress.stateName
                                            ? salesInvoicePartyAddress.stateName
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
                                      borderTop: salesPrint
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
                                          <th className="w-[20%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Item Name
                                          </th>
                                          <th className="w-[10%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Qty
                                          </th>
                                          <th className="w-[15%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Rate
                                          </th>
                                          <th className="w-[15%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Discount
                                          </th>
                                          <th className="w-[15%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Tax
                                          </th>
                                          <th className="w-[20%] uppercase text-end table-sales-invoice-print-main-head text-[12px] font-semibold">
                                            Amount
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody className="mb-8">
                                        {salesInvoiceData &&
                                        salesInvoiceData.items &&
                                        salesInvoiceData.items.length > 0
                                          ? salesInvoiceData.items.map(
                                              (data, index) => {
                                                const serialIds =
                                                  data.serialIds &&
                                                  data.serialIds.length > 0
                                                    ? data.serialIds
                                                    : [];
                                                const serialNo =
                                                  data.serialNo &&
                                                  data.serialNo.length > 0
                                                    ? data.serialNo
                                                    : [];
                                                const mergedArray =
                                                  serialIds.length > 0
                                                    ? serialIds.map(
                                                        (id, index) => {
                                                          return {
                                                            _id: id,
                                                            serialNo:
                                                              serialNo[index],
                                                            isChecked: true,
                                                          };
                                                        }
                                                      )
                                                    : [];
                                                const serialNoSelected =
                                                  data.serialIds &&
                                                  data.serialIds.length > 0
                                                    ? mergedArray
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
                                                      <p className="text-start text-[black]">
                                                        {data.itemName}
                                                      </p>
                                                      {data.serialIds &&
                                                      data.serialIds.length >
                                                        0 ? (
                                                        <p className="text-start font-label text-[11px] flex flex-col font-medium">
                                                          Serial No:{" "}
                                                          <p className="text-[11px] font-medium">
                                                            {serialNoSelected}
                                                          </p>
                                                        </p>
                                                      ) : (
                                                        ""
                                                      )}
                                                      <p className="text-start font-label text-[#5a5a5a] text-[12px] font-medium">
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
                                                        ({" "}
                                                        {data.discountPercentage !==
                                                        ""
                                                          ? data.discountPercentage +
                                                            "%"
                                                          : // +"%"
                                                            "0%"}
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
                                                        {" "}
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
                                                          null &&
                                                        (data.taxPercentageName ==
                                                          "Exempted" ||
                                                          data.taxPercentageName ==
                                                            "None")
                                                          ? 0 + "%"
                                                          : data.taxPercentageName !==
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
                                                          ? "text-[black] table-purchase-main-preview-items-print-data-new text-[11px] pr-3 pl-1 text-end"
                                                          : "text-[black] table-purchase-main-preview-items-print-data-new text-[12px] text-end"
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
                                            10 -
                                              salesInvoiceData?.items?.length ||
                                            0,
                                        }).map((_, i) => (
                                          <tr
                                            key={`empty-${i}`}
                                            style={{
                                              height:
                                                salesInvoiceData?.items
                                                  ?.length === 1 &&
                                                salesPrint == true
                                                  ? "41px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 2 &&
                                                    salesPrint == true
                                                  ? "35px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 3 &&
                                                    salesPrint == true
                                                  ? "25px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 4 &&
                                                    salesPrint == true
                                                  ? "23px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 5 &&
                                                    salesPrint == true
                                                  ? "21px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 6 &&
                                                    salesPrint == true
                                                  ? "19px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 7 &&
                                                    salesPrint == true
                                                  ? "17px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 8 &&
                                                    salesPrint == true
                                                  ? "15px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 9 &&
                                                    salesPrint == true
                                                  ? "13px"
                                                  : salesInvoiceData?.items
                                                      ?.length >= 10 &&
                                                    salesPrint == true
                                                  ? "11px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 1
                                                  ? "45px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 2
                                                  ? "40px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 3
                                                  ? "31px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 4
                                                  ? "29px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 5
                                                  ? "27px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 6
                                                  ? "25px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 7
                                                  ? "23px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 8
                                                  ? "21px"
                                                  : salesInvoiceData?.items
                                                      ?.length === 9
                                                  ? "19px"
                                                  : "17px",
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

                                        {salesInvoiceData &&
                                        salesInvoiceData.discountAmount > 0 &&
                                        salesInvoiceData.displayAfterTax ===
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
                                                {salesInvoiceData &&
                                                salesInvoiceData.discountAmount >
                                                  0
                                                  ? "- ₹ " +
                                                    formatAmount(
                                                      parseFloat(
                                                        salesInvoiceData.discountAmount
                                                      )
                                                    )
                                                  : "- ₹ " + 0}
                                              </p>
                                            </td>
                                          </tr>
                                        ) : (
                                          ""
                                        )}

                                        {salesInvoiceData &&
                                        salesInvoiceData.autoroundoffamount !==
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
                                                  {salesInvoiceData.isautoroundoffadd &&
                                                  salesInvoiceData.isautoroundoffadd ==
                                                    true
                                                    ? "(+)"
                                                    : salesInvoiceData.isautoroundoffreduce &&
                                                      salesInvoiceData.isautoroundoffreduce ==
                                                        true
                                                    ? "(-)"
                                                    : ""}
                                                </p>

                                                <p className="ml-1">
                                                  {salesInvoiceData &&
                                                  salesInvoiceData.autoroundoffamount
                                                    ? "₹ " +
                                                      salesInvoiceData.autoroundoffamount.toLocaleString(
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
                                        {salesInvoiceData &&
                                        salesInvoiceData.charges &&
                                        salesInvoiceData.charges.length > 0 ? (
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
                                                {salesInvoiceData &&
                                                salesInvoiceData.charges &&
                                                salesInvoiceData.charges
                                                  .length > 0
                                                  ? "₹ " +
                                                    salesInvoiceData.charges[0].chargeAmount.toLocaleString(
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
                                                {totals && totals.discountPirce
                                                  ? parseFloat(
                                                      totals.discountPirce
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
                                                {totals && totals.tax
                                                  ? formatAmount(
                                                      parseFloat(totals.tax)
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
                                                {salesInvoiceData &&
                                                salesInvoiceData.totalAmount &&
                                                salesInvoiceData.autoroundoff ===
                                                  true
                                                  ? Math.round(
                                                      parseFloat(
                                                        salesInvoiceData.totalAmount
                                                      )
                                                    )
                                                  : salesInvoiceData &&
                                                    salesInvoiceData.totalAmount &&
                                                    salesInvoiceData.autoroundoff ===
                                                      false
                                                  ? formatAmount(
                                                      parseFloat(
                                                        salesInvoiceData.totalAmount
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
                                                {salesInvoiceData &&
                                                salesInvoiceData.amountreceived !==
                                                  0 &&
                                                salesInvoiceData.autoroundoff ===
                                                  true
                                                  ? Math.round(
                                                      parseFloat(
                                                        salesInvoiceData.amountreceived
                                                      )
                                                    )
                                                  : salesInvoiceData &&
                                                    salesInvoiceData.amountreceived !==
                                                      0 &&
                                                    salesInvoiceData.autoroundoff ===
                                                      false
                                                  ? formatAmount(
                                                      parseFloat(
                                                        salesInvoiceData.amountreceived
                                                      )
                                                    )
                                                  : "0.00"}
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
                                className="mt-2"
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
                                      salesInvoicePartyAddress.state ? (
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
                                      salesInvoicePartyAddress.state ? (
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
                                      salesInvoicePartyAddress.state ? (
                                        ""
                                      ) : (
                                        <th className={gstRateRow}>Rate</th>
                                      )}
                                      {stateId !==
                                      salesInvoicePartyAddress.state ? (
                                        ""
                                      ) : (
                                        <th className={gstRateRow}>Amount</th>
                                      )}
                                      <th className={gstRateFinalRow}>{""}</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {salesInvoiceData &&
                                    salesInvoiceData.items &&
                                    salesInvoiceData.items.length > 0 &&
                                    stateId !==
                                      salesInvoicePartyAddress.state &&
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
                                      : salesInvoiceData &&
                                        salesInvoiceData.items &&
                                        salesInvoiceData.items.length > 0 &&
                                        stateId ===
                                          salesInvoicePartyAddress.state &&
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
                                className="mt-2"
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
                                      width: salesPrint ? "100%" : "",
                                      borderBottom: salesPrint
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
                                        {salesInvoiceData &&
                                        salesInvoiceData.totalAmount
                                          ? toWords.convert(
                                              salesInvoiceData.totalAmount,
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
                                        downloadLoading || salesPrint
                                          ? "flex"
                                          : "flex"
                                      }
                                    >
                                      <Col
                                        style={{
                                          borderRight: salesPrint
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
                                            {salesInvoiceData
                                              ? salesInvoiceData.notes
                                              : ""}
                                          </p>
                                        </div>
                                        <div className="w-[100%] purchase-label mt-1">
                                          <h1
                                            className={"font-black text-[13px]"}
                                          >
                                            Terms and Conditions
                                          </h1>
                                          <p className={"text-[13px]"}>
                                            {salesInvoiceData
                                              ? salesInvoiceData.termsandconditions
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
                                          {salesInvoiceData &&
                                          salesInvoiceData.authorizedsignatur !==
                                            undefined ? (
                                            <Image
                                              height={20}
                                              width={130}
                                              src={
                                                salesInvoiceData &&
                                                salesInvoiceData.authorizedsignatur
                                              }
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
          history.push("/sales-return");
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
        <div
          className="text-center w-[100%]"
          style={{
            fontFamily: "Poppins",
          }}
        >
          <ExclamationCircleOutlined className="mb-2 text-center text-[#f1c40f] font-bold text-[44px]" />
          <h1 className="text-center font-label text-[16px] font-bold">
            Are you sure you want to leave this page?
          </h1>
          <p className="text-center font-label text-[13px] mt-2">
            All unsaved changes will be lost!
          </p>
        </div>
      </Modal>

      {/* Delete Sales Return modal */}

      <Modal
        open={deletePurchaseModal}
        onOk={() => {
          deletePurchaseInvoiceDetails();
        }}
        closeIcon
        maskClosable={false}
        okText={`Delete Sales Return`}
        cancelText={"Cancel"}
        okType="danger"
        onCancel={() => setDeletePurchaseModal(false)}
        height={300}
        okButtonProps={{
          disabled: isButtonDisabled ? true : false,
        }}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div className="text-center flex justify-center">
            <CancelBtn />
            <div className="ml-3">
              <OkBtn />
            </div>
          </div>
        )}
      >
        <div
          className="text-center w-[100%] p-4"
          style={{
            fontFamily: "Poppins",
          }}
        >
          <ExclamationCircleOutlined className="mb-2 text-center text-[#f1c40f] font-bold text-[44px]" />
          <h1 className="text-center text-[18px] font-bold">
            Are you sure you want to delete these sales?
          </h1>
          <p className="text-center text-[14px] mt-2">
            The selected sales will be deleted from the sales Inventory. Once
            deleted you will not be able to restore these sales.
          </p>
        </div>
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

SalesInvoiceReturn.propTypes = {
  location: PropTypes.any,
};

export default SalesInvoiceReturn;
