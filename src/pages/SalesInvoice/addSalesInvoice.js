/* eslint eqeqeq: "off" */
import React, { useEffect, useState, useRef } from "react";
import MetaTags from "react-meta-tags";
import {
  Button,
  Checkbox,
  Col,
  Divider,
  Input,
  Modal,
  Row,
  Space,
  Tooltip,
  Typography,
  Skeleton,
  Switch,
  AutoComplete,
  Select,
  Radio,
  Upload,
  Image,
} from "antd";
import qrCodeLogo from "../../assets/images/barcode-placeholder.svg";
import { ToastContainer } from "react-toastify";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  SettingOutlined,
  PlusOutlined,
  CloseCircleOutlined,
  PlusCircleFilled,
  CloseCircleFilled,
  //   CloseCircleOutlined,
  DownOutlined,
  ArrowLeftOutlined,
  ArrowDownOutlined,
  InfoCircleOutlined,
  DeleteOutlined,
  SearchOutlined,
  ExclamationCircleOutlined,
  SaveFilled,
  SaveOutlined,
} from "@ant-design/icons";
import { PiBarcodeBold } from "react-icons/pi";
import { isEmpty, isUndefined } from "lodash";
import moment from "moment";
import { BiQrScan } from "react-icons/bi";
import { Header } from "antd/es/layout/layout";
import { useHistory } from "react-router";
import useMedia from "use-media-antd-query";
import { useDispatch, useSelector } from "react-redux";
import SimpleReactValidator from "simple-react-validator";
import PropTypes from "prop-types";
import axios from "axios";
import { toast } from "react-toastify";
// import InvoiceSettingLogo from "../../assets/images/invoice-setting-theme-banner.svg";
import CreateItems from "../Items/items";
import useBeforeUnload from "../../components/Prompting";
import "./index.css";
import {
  createPartiesList,
  loadParties,
  updatePartiesList,
} from "../../store/parties/actions";
import {
  loadFinancialYearList,
  loadPrefixSettingsList,
} from "../../store/expenses/actions";
import {
  // loadCreditNoteList,
  loadSalesInvoice,
  loadSalesInvoiceRecordsMetaData,
} from "../../store/sales-invoice/actions";
import api from "../../helpers";
import { loadPartyAccountList } from "../../store/payment-in/actions";
import {
  createCategoryList,
  loadCategory,
  loadItems,
} from "../../store/items/actions";

const CreateSalesInvoice = (props) => {
  const history = useHistory();
  const media = useMedia();
  const dispatch = useDispatch();
  //validations
  const simpleValidator = useRef(new SimpleReactValidator());
  const [, forceUpdate] = useState();

  //organisation id from login response
  const userName = localStorage.getItem("authData");

  const userNameDetails = JSON.parse(userName);

  const organizationId = !isEmpty(userNameDetails)
    ? userNameDetails.user.organizations[0].organizationId
    : "";
  const organizationName = !isEmpty(userNameDetails)
    ? userNameDetails.user.organizations[0].organizationName
    : "";
  const pageMode =
    props.location && props.location.state ? props.location.state.mode : "";
  const userId = !isEmpty(userNameDetails) ? userNameDetails.user._id : "";

  const salesInvoiceList = { organizationId: organizationId };

  const updatedData =
    props.location && props.location.state
      ? props.location.state.salesInvoiceData
      : "";

  //purchase State values
  const [poDate, setPoDate] = useState("");
  const [poNo, setPoNo] = useState("");
  const [orgInvoiceNo, setOrgInvoiceNo] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("");
  const [validDate, setValidDate] = useState("");
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [addDueDate, setAddDueDate] = useState(false);
  const [partyMode, setPartyMode] = useState("");
  const [columnSettings, setColumnSettings] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [additionalChargesOpen, setAdditionalChargesOpen] = useState(false);
  const [discountOpen, setDiscountOpen] = useState(false);
  const [accountDetails, setAccountDetails] = useState([]);
  const [autoRoundOff, setAutoRoundOff] = useState(false);
  // const [signatureModal, setSignatureModal] = useState(false);
  const [fullyPaid, setFullyPaid] = useState("");
  const [autoRoundOffMethod, setAutoRoundOffMethod] = useState([]);
  const [applyTcs, setApplyTcs] = useState("");
  const [tcsList, setTcsList] = useState([]);
  const [tcsAmount, setTcsAmount] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [amountPaidList, setAmountPaidList] = useState([]);
  const [notes, setNotes] = useState("");
  const [termsConditions, setTermsConditions] = useState("");
  const [updatePreviewImage, setUpdatePreviewImage] = useState("");

  //Initial load
  const salesPrefixList = { organizationId: organizationId, isType: "isSales" };
  const poDateValue = moment().format("YYYY-MM-DD");
  const validDateValue = moment().add(30, "days").format("YYYY-MM-DD");
  const paymentTermsOnly = moment(validDateValue).diff(poDateValue, "days");
  const validDateUpdated =
    updatedData !== undefined && pageMode === "Edit"
      ? moment(updatedData.dueDate).format("YYYY-MM-DD")
      : "";
  useEffect(() => {
    setAdditionalOptions({
      value: "No Tax Applicable",
      label: "No Tax Applicable",
    });
    setDiscount({
      value: "Display After Tax",
      label: "Display After Tax",
    });
    setAutoRoundOffMethod({
      value: "add",
      label: "+ Add",
    });
    // setAutoRoundOffMethod([]);
    setTimeout(() => {
      if (pageMode === "Edit") {
        setValidDate(validDateUpdated);
      } else {
        setValidDate(validDateValue);
      }
    }, 500);
    setPoDate(poDateValue);

    setPaymentTerms(paymentTermsOnly);
    setAmountPaidList({
      label: "Cash",
      value: "66c9bd5ab3fca462ca48a87e",
    });
    dispatch(loadSalesInvoiceRecordsMetaData());
    dispatch(loadFinancialYearList());
    dispatch(loadPrefixSettingsList(salesPrefixList));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //reducer state
  const { parties_list = [] } = useSelector((state) => state.Parties);
  const { organization_list = [] } = useSelector((state) => state.Organisation);
  const { financial_year_list = [], prefix_settings_list = [] } = useSelector(
    (state) => state.Expenses
  );

  const { recordsMetaData = {} } = useSelector((state) => state.SalesInvoice);
  const { party_account_list = [] } = useSelector((state) => state.PaymentIn);
  const {
    items_list = [],
    category_list = [],
    // grade_list = [],
    // recordsMetaData = {},
  } = useSelector((state) => state.Items);

  const financialyearId =
    financial_year_list && financial_year_list.length > 0
      ? financial_year_list[0]._id
      : "";
  const categoryOptions =
    category_list.length > 0
      ? category_list.map((c) => {
          return {
            label: c.categoryName,
            shortCode: c.shortCode,
            value: c._id,
          };
        })
      : [];
  const stateId =
    organization_list &&
    organization_list !== undefined &&
    organization_list.stateId !== undefined
      ? organization_list.stateId
      : "";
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
            label:
              data.accountNumber == "" && !isEmpty(data.accountName) ? (
                <h1 className="text-[12px] text-[#4096ffba]">
                  {data.accountName}
                </h1>
              ) : !isEmpty(data.accountNumber) && !isEmpty(data.accountName) ? (
                <>
                  <h1 className="text-[12px]">{data.accountName}</h1>
                  <p className="text-[12px] text-[#4096ffba] mt-[-7px]">
                    {data.accountNumber}
                  </p>
                </>
              ) : (
                ""
              ),
            value: data._id,
          };
        })
      : [];
  const partyBankAccountOptions =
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
            label:
              data.accountNumber == "" && !isEmpty(data.accountName) ? (
                <h1 className="text-[12px] text-[#4096ffba]">
                  {data.accountName}
                </h1>
              ) : !isEmpty(data.accountNumber) && !isEmpty(data.accountName) ? (
                <>
                  <h1 className="text-[12px]">{data.accountName}</h1>
                  <p className="text-[12px] text-[#4096ffba] mt-[-4px]">
                    {data.accountNumber}
                  </p>
                </>
              ) : (
                ""
              ),
            value: data._id,
          };
        })
      : [];
  const partyAccountList =
    partyAccountOptions && partyAccountOptions.length > 0
      ? partyAccountOptions.filter((data) => data.accountName !== "")
      : [];

  //po date change

  const handlePoDateChange = (date) => {
    const poDateValues = moment(date).format("YYYY-MM-DD");
    const validDateValues = moment(validDate).format("YYYY-MM-DD");

    setPoDate(date);
    const paymentTermsOnly = moment(validDateValues).diff(poDateValues, "days");
    setPaymentTerms(paymentTermsOnly + 1);
  };
  const handleValidDateChange = (date) => {
    const poDateValues = moment(poDate).format("YYYY-MM-DD");
    const validDateValues = moment(date).format("YYYY-MM-DD");

    setValidDate(date);
    const paymentTermsOnly = moment(validDateValues).diff(poDateValues, "days");
    setPaymentTerms(paymentTermsOnly + 1);
  };

  //sale data
  const [salesData, setSalesData] = useState({
    price: true,
    quantity: true,
    travel: true,
    batch: true,
    expiryDate: true,
    mfgDate: false,
  });
  //bank account details
  const [bankOpen, setBankOpen] = useState(false);
  const [bankSelected, setBankSelected] = useState(false);
  // const [bankId, setBankId] = useState("");
  const [bankDetails, setBankDetails] = useState({
    accountName: "",
    openingBalance: "",
    asOfDate: "",
    accountNumber: "",
    bankName: "",
    bankBranch: "",
    ifscCode: "",
    accountHolderName: "",
    upiId: "",
    label: "",
    value: "",
  });
  const [totalSectionData, setTotalSectionData] = useState({
    chargesData: "",
    additionalCharges: "",
    discountPercent: "",
    discountAmount: "",
    autoRoundOffValue: "",
    amountPaid: "",
    totalAmount: "",
    tcsTaxName: "",
    tcsSectionName: "",
    tcsRatePercent: "",
    tdsTaxName: "",
    tdsSectionName: "",
    tdsRatePercent: "",
  });
  const [additionalOptions, setAdditionalOptions] = useState([]);
  const [discount, setDiscount] = useState([]);
  const [batchDetailsArray, setBatchDetailsArray] = useState([]);
  const [prefixValidations, setPrefixValidations] = useState(false);

  const [pageRouting, setPageRouting] = useState(false);

  const [prefixSettings, setPrefixSettings] = useState({
    prefix: "",
    seqNo: "",
  });

  const handleChange = (e) => {
    setPrefixSettings({
      ...prefixSettings,
      [e.target.name]: e.target.value,
    });
  };
  const [serialDetailsArray, setSerialDetailsArray] = useState([]);

  const handleSalesChange = (e) => {
    const { name, value } = e.target;

    const validationRules = {
      // mobileNumber: /^[0-9]*$/, // Only numeric characters allowed
      discountPercent: /^(\d+\.?\d*|\.\d*)?$/,
      discountAmount: /^(\d+\.?\d*|\.\d*)?$/,
      autoRoundOffValue: /^\d*\.?\d*$/,
      totalAmount: /^\d*\.?\d*$/,
    };
    if (validationRules[name]) {
      if (validationRules[name].test(value) || value === "") {
        setTotalSectionData({
          ...totalSectionData,
          [name]: value,
        });
      }
    } else {
      setTotalSectionData({
        ...totalSectionData,
        [name]: value,
      });
    }

    if (name === "discountPercent") {
      let percent = value !== "" ? parseFloat(value) : 0;
      percent = Math.min(Math.max(percent, 0), 100);
      const discountPercentageValue =
        totals.totalAmount && percent
          ? parseFloat((totals.totalAmount * percent) / 100)
          : 0;
      setTotalSectionData({
        ...totalSectionData,
        [name]: percent,
        discountAmount:
          discountPercentageValue !== ""
            ? discountPercentageValue.toFixed(2)
            : 0,
      });
      if (discount && discount.value === "Display Before Tax") {
        setItemSelectedRows(calculateRows(discountPercentageValue, percent));
      }
    }
    if (name === "discountAmount") {
      let amount = value;
      amount = Math.min(Math.max(amount, 0), totals.totalAmount);

      const discountAmountValue =
        totals.totalAmount && amount
          ? parseFloat(100 * (amount / totals.totalAmount))
          : 0;

      setTotalSectionData({
        ...totalSectionData,
        [name]: amount,
        discountPercent:
          discountAmountValue !== "" ? discountAmountValue.toFixed(2) : 0,
      });
      if (discount && discount.value === "Display Before Tax") {
        setItemSelectedRows(calculateRows(amount, discountAmountValue));
      }
    }
  };

  //Item create modal
  const [itemModal, setItemModal] = useState(false);
  const [createItemModal, setCreateItemModal] = useState(false);
  const [scanQrModal, setScanQrModal] = useState(false);
  const [itemCategory, setItemCategory] = useState([]);
  const [expandable, setExpandable] = useState(false);
  const [serialModal, setSerialModal] = useState(false);
  const [quantityShow, setQuantityShow] = useState(false);
  const [pageRender, setPageRender] = useState(false);
  // const [salesPriceModal, setSalesPriceModal] = useState(false);
  // const [batchingModal, setBatchingModal] = useState(false);

  const handleClose = (data) => {
    setCreateItemModal(data);
  };

  //Serialisation
  const [serialOpenStock, setSerialOpenStock] = useState("");
  const [serialData, setSerialData] = useState([
    {
      serialNo: "",
    },
  ]);

  const addSerialData = () => {
    setSerialData([
      ...serialData,
      {
        serialNo: "",
      },
    ]);
    // setSerialDataAdd(true);
    setPageRender(!pageRender);
  };

  const removeSerialData = (index) => {
    const array = serialData;
    if (index !== 0) {
      if (index > -1) {
        array.splice(index, 1);
        setSerialOpenStock(array.length);
        // if (array.length === 1) {
        //   setSerialData([
        //     ...serialData,
        //     {
        //       serialNo: "",
        //     },
        //   ]);
        // }
      }
    }
    setPageRender(!pageRender);
  };

  const handleSerialDataChange = (e, name, index) => {
    var fieldList = serialData;
    if (name === "serialNo") {
      fieldList[index][name] = e.target.value;
      setSerialData(fieldList);

      // if (fieldList.length > 0 && !isEmpty(fieldList[0].serialNo)) {
      setSerialOpenStock(fieldList.length);
      // }
      setPageRender(!pageRender);
    }
  };

  //Search parties
  const [renderPage, setRenderPage] = useState(false);

  //item selected rows
  const [itemSearch, setItemSearch] = useState("");
  const [itemCategoryModal, setItemCategoryModal] = useState(false);

  const handleItemSearch = (event) => {
    const filteredRows = itemsDataTable
      .filter((row) =>
        row.itemNameValue
          .toLowerCase()
          .includes(event.target.value.toLowerCase())
      )
      .filter((item, index, self) => self.indexOf(item) === index); // Remove duplicates
    // .filter((item) =>

    //   item.toLowerCase().includes(search.toLowerCase()) // Case-insensitive match
    // )
    setItemSearch(event.target.value);
    setItemRows(filteredRows);
  };

  const [itemRows, setItemRows] = useState([
    {
      itemName: "",
      ramId: "",
      ramName: "",
      itemChecked: "",
      itemNameValue: "",
      itemDescription: "",
      itemCode: "",
      isWithTax: "",
      isWithoutTax: "",
      salesPrice: "",
      purchasePrice: "",
      salesPriceValue: "",
      discountPrice: "",
      discountPercentage: "",
      taxPercentageValue: "",
      taxValue: "",
      totalAmount: "",
      categoryId: "",
      categoryName: "",
      stockQTY: "",
      quantityCount: 0,
      createdAt: "",
      createdBy: "",
      customFields: "",
      taxPercentageId: "",
      taxPercentageName: "",
      image: "",
      isProduct: "",
      hsnCode: "",
      isService: "",
      measuringId: "",
      serialDetails: [],
      batchDetails: [],
      serialMeasuringId: "",
      updatedAt: "",
      itemUpdateId: "",
      _id: "",
      itemId: "",
      index: "",
      action: "",
      status: "",
    },
  ]);

  const [itemSelectedRows, setItemSelectedRows] = useState([
    {
      itemName: "",
      ramId: "",
      itemId: "",
      ramName: "",
      itemChecked: "",
      itemNameValue: "",
      itemDescription: "",
      itemCode: "",
      isWithTax: "",
      isWithoutTax: "",
      salesPrice: "",
      purchasePrice: "",
      salesPriceValue: "",
      discountPrice: "",
      discountPercentage: "",
      taxPercentageValue: "",
      taxValue: "",
      totalAmount: "",
      categoryId: "",
      categoryName: "",
      stockQTY: "",
      quantityCount: 0,
      createdAt: "",
      createdBy: "",
      customFields: "",
      taxPercentageId: "",
      taxPercentageName: "",
      image: "",
      isProduct: "",
      hsnCode: "",
      isService: "",
      measuringId: "",
      serialDetails: [],
      batchDetails: [],
      serialMeasuringId: "",
      updatedAt: "",
      itemUpdateId: "",
      _id: "",
      index: "",
      action: "",
      status: "",
    },
  ]);

  const itemsDataTable =
    items_list && items_list.length > 0
      ? items_list.map((data, index) => {
          const categoryName =
            categoryOptions && categoryOptions.length > 0
              ? categoryOptions.find(
                  (category) => category.value === data.categoryId
                )
              : "";

          const categoryNameValue = !isEmpty(categoryName)
            ? categoryName.label
            : "";
          const gstPercentage =
            data.gstPercentageName !== null
              ? data.gstPercentageName.replace(/^%|%$/g, "")
              : 0;
          return {
            index: index + 1,
            itemName: data.itemName,
            itemNameValue: data.itemName,
            itemDescription: "",
            itemChecked: "",
            isChecked: data.isChecked,
            taxPercentageValue: gstPercentage,
            _id: data._id,
            itemId: data._id,
            isWithTax: data.withTax === true ? true : false,
            isWithoutTax: data.withTax === false ? true : false,
            itemCode: data.itemCode ? data.itemCode : "--",
            salesPrice: data.salesPrice ? data.salesPrice : "",
            purchasePrice: data.purchasePrice
              ? parseFloat(data.purchasePrice).toFixed(2)
              : "",
            stockQTY: data.noofStock ? data.noofStock : "--",
            batchDetails: data.batchDetails,
            createdAt: data.createdAt,
            createdBy: data.createdBy,
            customFields: data.customFields,
            categoryId: data.categoryId,
            itemUpdateId: "",
            categoryName: data.categoryName,
            categoryNameValue: categoryNameValue,
            taxPercentageId:
              data.gstPercentageId !== null ||
              data.gstPercentageId !== undefined
                ? data.gstPercentageId
                : "66f68f17cf8942d1531c55f4",
            taxPercentageName:
              data.gstPercentageName !== null ||
              data.gstPercentageName !== undefined
                ? data.gstPercentageName
                : "0%",
            serialMeasuringId: data.serialMeasuringId,
            serialMeasuringName: data.serialMeasuringName,
            image: data.image,
            itemCodeValue: data.itemCode,
            salesPriceValue: data.salesPrice,
            purchasePriceValue: data.purchasePrice,
            quantityCount: data.quantityCount ? data.quantityCount : 0,
            categoryIdValue: data.categoryId,
            hsnCode: data.HSNCode,
            descriptionValue: data.description,
            isProduct: data.isProduct,
            isService: data.isService,
            measuringId: data.measuringId,
            description: data.description,
            serialDetails:
              data.serialDetails && data.serialDetails.length > 0
                ? data.serialDetails.map((serial) => {
                    return {
                      isChecked: false,
                      _id: serial._id,
                      serialStatus: serial.serialStatus,
                      date: serial.dateCreated,
                      serialNo: serial.serialNo,
                    };
                  })
                : [],
            updatedAt: data.updatedAt,
            ramId: "",
            ramName: "",
            status: data.status,
          };
        })
      : [];

  useEffect(() => {
    if (itemsDataTable && itemsDataTable.length > 0) {
      setItemRows(itemsDataTable);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items_list]);

  //handle item rows change
  const handleItemChange = (e, name, index, data) => {
    const itemList = itemRows;
    if (name == "itemChecked") {
      itemList[index][name] = e.target.checked;
      setItemRows(itemList);
      setRenderPage(!renderPage);

      const selectedIndex = itemSelectedRows.indexOf(data);
      let newSelecteds = [];
      if (e.target.checked === true) {
        if (selectedIndex === -1) {
          newSelecteds = newSelecteds.concat(itemSelectedRows, data);
        }
      } else {
        newSelecteds = newSelecteds.concat(itemSelectedRows.slice(0, -1));
      }

      const itemSelectedFilteredRows =
        newSelecteds && newSelecteds.length > 0
          ? newSelecteds.filter((data) => !isEmpty(data.itemName))
          : [];

      const itemSelectedArrays =
        newSelecteds &&
        itemSelectedFilteredRows &&
        itemSelectedFilteredRows.length > 0
          ? itemSelectedFilteredRows.map((data, index) => {
              const discountedPrice =
                data.quantityCount !== undefined &&
                data.salesPrice &&
                data.isWithTax == true
                  ? data.quantityCount * data.salesPriceValue
                  : data.quantityCount !== undefined && data.salesPrice
                  ? data.quantityCount * data.salesPrice
                  : data.quantityCount == undefined && data.salesPrice
                  ? data.salesPrice
                  : 0;
              const discountPriceValue =
                data.discountPrice !== "" ? Number(data.discountPrice) : 0;
              const totalPriceData =
                data.discountPrice !== "" && data.discountPrice > 0
                  ? parseFloat(discountedPrice - discountPriceValue)
                  : discountedPrice;
              const taxPercentageName =
                data.taxPercentageValue !== ""
                  ? data.taxPercentageValue
                  : data.taxPercentageName == "None" ||
                    data.taxPercentageName == "Exempted"
                  ? 0
                  : data.taxPercentageName !== ""
                  ? data.taxPercentageName
                  : 0;
              const percentageValue = parseFloat(
                totalPriceData * taxPercentageName
              );

              const gstInclusion = Number(100) + Number(taxPercentageName);

              const totalSetAmountData =
                taxPercentageName !== undefined && data.isWithoutTax == true
                  ? parseFloat(percentageValue / 100)
                  : taxPercentageName !== undefined && data.isWithTax == true
                  ? Number(percentageValue) / Number(gstInclusion).toFixed(2)
                  : "";
              const salesPrice =
                data.isWithTax == true
                  ? parseFloat(
                      data.quantityCount * data.salesPriceValue -
                        totalSetAmountData
                    )
                  : data.isWithoutTax == true
                  ? data.salesPrice
                  : data.salesPrice;
              const totalPrice =
                totalSetAmountData !== undefined && data.isWithoutTax == true
                  ? parseFloat(totalPriceData)
                  : data.isWithTax == true && totalSetAmountData !== undefined
                  ? Number(salesPrice) + Number(totalSetAmountData)
                  : totalPriceData;
              const taxPercentageValue = data.taxPercentageValue
                ? data.taxPercentageValue
                : data.taxPercentageName.replace(/^%|%$/g, "");

              return {
                index: index + 1,
                itemName: data.itemName,
                itemNameValue: data.itemName,
                itemDescription: data.itemDescription,
                itemChecked: true,
                _id: data._id,
                itemId: data._id,
                itemCode: data.itemCode ? data.itemCode : "--",
                salesPrice: data.salesPrice ? salesPrice : "",
                purchasePrice: data.purchasePrice ? data.purchasePrice : "",
                isWithTax: data.isWithTax ? data.isWithTax : "",
                isWithoutTax: data.isWithoutTax ? data.isWithoutTax : "",
                stockQTY: data.noofStock ? data.noofStock : "--",
                batchDetails: data.batchDetails,
                createdAt: data.createdAt,
                createdBy: data.createdBy,
                ramId: data.ramId,
                ramName: data.ramName,
                customFields: data.customFields,
                categoryId: data.categoryId,
                categoryName: data.categoryName,
                categoryNameValue: data.categoryName,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                taxPercentageValue:
                  data.taxPercentageName !== null ? taxPercentageValue : 0,
                serialMeasuringId: data.serialMeasuringId,
                serialMeasuringName: data.serialMeasuringName,
                image: data.image,
                itemCodeValue: data.itemCode,
                salesPriceValue: data.salesPrice,
                purchasePriceValue: data.purchasePrice,
                discountPrice: !isUndefined(data.discountPrice)
                  ? data.discountPrice
                  : 0,
                discountPercentage: !isUndefined(data.discountPercentage)
                  ? data.discountPercentage
                  : 0,
                taxPercentage: data.taxPercentage,
                taxValue: totalSetAmountData,
                totalAmount: totalPrice,
                quantityCount:
                  e.target.checked === true
                    ? 1
                    : data.quantityCount
                    ? data.quantityCount
                    : "",
                categoryIdValue: data.categoryId,
                hsnCode: data.hsnCode,
                descriptionValue: data.description,
                isProduct: data.isProduct,
                isService: data.isService,
                measuringId: data.measuringId,
                description: data.description,
                serialDetails: data.serialDetails,
                updatedAt: data.updatedAt,
                status: data.status,
              };
            })
          : [];

      setItemSelectedRows(itemSelectedArrays);
    }
  };

  const removeItemsData = (index) => {
    const array = [...itemSelectedRows];
    array.splice(index, 1); // Remove the row at the specified index
    setItemSelectedRows(array);
    setPageRender(!pageRender);
  };

  const selectedSerialArray =
    serialDetailsArray && itemRows && itemRows.length > 0
      ? itemRows.find((data) => data.index === serialDetailsArray.index)
      : [];

  const handleSerialCheckboxChange = (itemIndex, serialIndex) => {
    const updatedItems = itemRows.map((item) => {
      if (item.index !== itemIndex) return item;

      const updatedSerialDetails = item.serialDetails.map((serial, idx) => {
        if (idx !== serialIndex) return serial;
        return { ...serial, isChecked: !serial.isChecked };
      });
      return {
        ...item,
        serialDetails: updatedSerialDetails,
        quantityCount: updatedSerialDetails.filter((s) => s.isChecked === true)
          .length,
      };
    });
    setItemRows(updatedItems);

    const updatedItem = updatedItems.find((i) => i.index === itemIndex);
    // Update quantityCount
    // item.quantityCount = checkedCount;
    const itemSelectedArrays =
      updatedItem && [updatedItem].length > 0
        ? [updatedItem].map((data, index) => {
            const discountedPrice =
              serialOpenStock && data.salesPrice && data.isWithTax == true
                ? serialOpenStock * Number(data.salesPriceValue)
                : serialOpenStock && data.salesPrice
                ? serialOpenStock * Number(data.salesPrice)
                : serialOpenStock == undefined && data.salesPrice
                ? Number(data.salesPrice)
                : 0;
            const discountPriceValue =
              data.discountPrice !== "" ? Number(data.discountPrice) : 0;
            const totalPriceData =
              data.discountPrice !== "" && data.discountPrice > 0
                ? parseFloat(discountedPrice - discountPriceValue)
                : discountedPrice;
            const taxPercentageName =
              data.taxPercentageValue !== ""
                ? data.taxPercentageValue
                : data.taxPercentageName == "None" ||
                  data.taxPercentageName == "Exempted"
                ? 0
                : data.taxPercentageName !== ""
                ? data.taxPercentageName
                : 0;
            const percentageValue = parseFloat(
              totalPriceData * taxPercentageName
            );

            const gstInclusion = Number(100) + Number(taxPercentageName);

            const totalSetAmountData =
              taxPercentageName !== undefined && data.isWithoutTax == true
                ? parseFloat(percentageValue / 100)
                : taxPercentageName !== undefined && data.isWithTax == true
                ? Number(percentageValue) / Number(gstInclusion).toFixed(2)
                : "";
            const salesPrice =
              data.isWithTax == true
                ? parseFloat(
                    data.quantityCount * data.salesPriceValue -
                      totalSetAmountData
                  )
                : data.isWithoutTax == true
                ? data.salesPrice
                : data.salesPrice;
            const totalPrice =
              totalSetAmountData !== undefined && data.isWithoutTax == true
                ? parseFloat(totalPriceData)
                : data.isWithTax == true && totalSetAmountData !== undefined
                ? Number(salesPrice) + Number(totalSetAmountData)
                : totalPriceData;

            return {
              index: index + 1,
              itemName: data.itemName,
              itemNameValue: data.itemName,
              itemChecked: data.quantityCount < 1 ? false : true,
              _id: data._id,
              itemDescription: data.itemDescription,
              itemCode: data.itemCode ? data.itemCode : "--",
              salesPrice: data.salesPrice ? salesPrice : "",
              purchasePrice: data.purchasePrice ? data.purchasePrice : "",
              stockQTY: data.noofStock ? data.noofStock : "--",
              batchDetails: data.batchDetails,
              createdAt: data.createdAt,
              createdBy: data.createdBy,
              customFields: data.customFields,
              itemId: data._id,
              categoryId: data.categoryId,
              categoryName: data.categoryName,
              categoryNameValue: data.categoryName,
              taxPercentageId:
                data.taxPercentageId !== null
                  ? data.taxPercentageId
                  : "66f68f17cf8942d1531c55f4",
              taxPercentageName:
                data.taxPercentageName !== null ? data.taxPercentageName : "0%",
              taxPercentageValue: data.taxPercentageValue,
              serialMeasuringId: data.serialMeasuringId,
              serialMeasuringName: data.serialMeasuringName,
              image: data.image,
              itemCodeValue: data.itemCode,

              ramId: data.ramId,
              ramName: data.ramName,
              salesPriceValue:
                data.salesPrice && parseFloat(data.salesPrice).toFixed(2),
              purchasePriceValue:
                data.purchasePrice && parseFloat(data.purchasePrice).toFixed(2),
              discountPrice: !isUndefined(data.discountPrice)
                ? data.discountPrice
                : 0,
              discountPercentage: !isUndefined(data.discountPercentage)
                ? data.discountPercentage
                : 0,
              isWithTax: data.isWithTax ? data.isWithTax : "",
              isWithoutTax: data.isWithoutTax ? data.isWithoutTax : "",
              taxPercentage: data.taxPercentage,
              taxValue: totalSetAmountData,
              totalAmount: totalPrice && parseFloat(totalPrice).toFixed(2),
              quantityCount: data.quantityCount
                ? data.serialDetails.filter((s) => s.isChecked).length
                : 1,
              categoryIdValue: data.categoryId,
              hsnCode: data.hsnCode,
              descriptionValue: data.description,
              isProduct: data.isProduct,
              isService: data.isService,
              measuringId: data.measuringId,
              description: data.description,
              serialDetails:
                data.serialDetails.length > 0 &&
                data.serialDetails.filter((serial) => serial.isChecked == true),
              updatedAt: data.updatedAt,
              status: data.status,
            };
          })
        : [];
    const filteredItemSelectedRows =
      itemSelectedRows.length > 0 && itemSelectedRows[0].itemId !== ""
        ? itemSelectedRows.concat(itemSelectedArrays)
        : itemSelectedArrays;
    const filteredData = Object.values(
      filteredItemSelectedRows.reduce((acc, item) => {
        if (
          !acc[item._id] ||
          acc[item._id].quantityCount < item.quantityCount
        ) {
          acc[item._id] = item;
        }
        return acc;
      }, {})
    );

    setItemSelectedRows(filteredData);
    return updatedItems;
  };

  // Helper function to calculate rows
  const calculateRows = (mainDiscountAmount, percent) => {
    const totalPriceItem =
      (itemSelectedRows &&
        itemSelectedRows.length > 0 &&
        itemSelectedRows[0].salesPrice !== "" &&
        itemSelectedRows.reduce(
          (sum, row) =>
            parseFloat(
              Number(sum) + Number(row.salesPrice * row.quantityCount)
            ),
          0
        )) ||
      1;
    return itemSelectedRows.map((row) => {
      const quantityValue =
        row.quantityCount !== undefined ? row.quantityCount : 0;
      const price =
        row.quantityCount > 0
          ? parseFloat(row.salesPrice * quantityValue)
          : Number(row.salesPrice || 0);
      // const priceValue = price;
      const taxRate =
        // row.taxPercentageName !== ""
        //   ? Number(row.taxPercentageName || 0)
        //   :
        row.taxPercentageValue !== "" ? Number(row.taxPercentageValue || 0) : 0;

      // Default values
      let discountAmount = 0;
      let discountPercentage = 0;
      let amount = 0;

      // If there's no discount, skip discount math
      if (mainDiscountAmount > 0) {
        const rowShare = parseFloat(price / totalPriceItem);
        discountAmount = parseFloat(rowShare * mainDiscountAmount);

        // Clamp to max price
        if (discountAmount > price) discountAmount = price;

        discountPercentage = parseFloat(percent);
        if (discountPercentage > 100) discountPercentage = 100;
      }
      const discountedPrice = parseFloat(price - discountAmount);
      const tax = parseFloat((discountedPrice * taxRate) / 100);
      amount = discountedPrice + tax;

      return {
        ...row,
        discountPrice: discountAmount.toFixed(2),
        discountPercentage: discountPercentage.toFixed(2),
        totalAmount: Math.max(amount, 0).toFixed(2), // Ensure non-negative
        taxValue: tax,
        taxPercentageName: taxRate,
      };
    });
  };

  const discountAmountMandatory =
    itemSelectedRows && itemSelectedRows.length > 0
      ? itemSelectedRows.filter((data) => data.discountPrice > 1)
      : [];

  console.log(itemSelectedRows, "itemSelectedRows");

  //item Selected on change
  const itemSelectedChange = (e, name, index) => {
    var itemList = itemSelectedRows;
    if (name == "itemDescription") {
      e = e.target.value;
      itemList[index][name] = e;
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "salesPrice") {
      e = e.target.value;
      const totalAmountData =
        !isUndefined(itemList[index].quantityCount) && e
          ? itemList[index].quantityCount * e
          : isUndefined(itemList[index].quantityCount) && e
          ? e
          : // : isEmpty(e) && itemList[index].quantityCount
            // ? itemList[index].quantityCount
            0;

      const discountPrice =
        totalAmountData !== "" && itemList[index].discountPercentage !== 0
          ? parseFloat(
              (itemList[index].discountPercentage * totalAmountData) / 100
            )
          : itemList[index].discountPrice
          ? parseFloat(itemList[index].discountPrice)
          : 0;
      const discountPercentage = itemList[index].discountPercentage
        ? parseFloat(itemList[index].discountPercentage)
        : 0;

      const totalAmountPrice =
        itemList[index].discountPrice &&
        parseFloat(itemList[index].discountPrice) > 0
          ? parseFloat(totalAmountData - discountPrice)
          : parseFloat(totalAmountData);
      const totalTaxSetAmount = itemList[index].taxPercentageValue
        ? parseFloat(itemList[index].taxPercentageValue * totalAmountPrice)
        : parseFloat(itemList[index].taxPercentageName * totalAmountPrice);
      const gstInclusion =
        Number(100) + Number(itemList[index].taxPercentageValue);
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? parseFloat(totalTaxSetAmount / gstInclusion)
          : parseFloat(totalTaxSetAmount / 100);
      const taxPercentageIdValue = itemList[index].taxPercentageId;
      const taxPercentageNameValue = itemList[index].taxPercentageName;

      const totalAmountDetails =
        itemList[index].isWithTax == true && totalSetAmountData
          ? parseFloat(totalAmountData + totalSetAmountData)
          : itemList[index].isWithoutTax == true && totalSetAmountData
          ? parseFloat(totalSetAmountData + totalAmountData)
          : totalAmountPrice;
      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;

      itemList[index][name] = e && parseFloat(e);
      // itemList[index][name] = e && parseFloat(e).toFixed(2);
      itemList[index]["discountPercentage"] = discountPercentage;
      itemList[index]["salesPriceValue"] = e;
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;
      itemList[index]["discountPrice"] = discountPrice;
      itemList[index]["taxPercentageId"] = taxPercentageIdValue;
      itemList[index]["taxPercentageNameValue"] = taxPercentageNameValue;
      itemList[index]["totalAmount"] =
        parseFloat(totalAmountDetails).toFixed(2);
      itemList[index]["taxValue"] = totalSetAmountData;
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "taxPercentageId") {
      // const gstPercentageId =
      //   e &&
      //   recordsMetaData &&
      //   recordsMetaData.gstPercentageOptions.find((data) => data.value === e);

      // const gstPercentage =
      //   gstPercentageId.label == "None" || gstPercentageId.label == "Exempted"
      //     ? 0
      //     : gstPercentageId.label.replace(/^%|%$/g, "");
      let gstPercentage = 0;
      const gstPercentageId =
        e &&
        recordsMetaData &&
        recordsMetaData.gstPercentageOptions.find((data) => data.value === e);

      if (gstPercentageId?.label) {
        gstPercentage = ["None", "Exempted"].includes(gstPercentageId.label)
          ? 0
          : gstPercentageId.label.replace(/^%|%$/g, "");
      }

      const totalAmount =
        !isUndefined(itemList[index].quantityCount) &&
        itemList[index].salesPriceValue &&
        itemList[index].isWithTax == true
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].salesPriceValue
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPriceValue &&
            itemList[index].isWithTax == true
          ? itemList[index].salesPriceValue
          : // : isEmpty(itemList[index].salesPriceValue) &&
          //   itemList[index].quantityCount &&
          //   itemList[index].isWithTax == true
          // ? itemList[index].quantityCount
          !isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPrice
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].salesPrice
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPrice
          ? itemList[index].salesPrice
          : // : isEmpty(itemList[index].salesPrice) &&
            //   itemList[index].quantityCount
            // ? itemList[index].quantityCount
            0;

      const totalSetAmountTotal = itemList[index].discountPrice
        ? parseFloat(totalAmount - itemList[index].discountPrice)
        : totalAmount;

      const gstInclusion = Number(100) + Number(gstPercentage);
      console.log(gstInclusion, "gstInclusion");
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? Number(totalSetAmountTotal * gstPercentage) / Number(gstInclusion)
          : parseFloat((totalSetAmountTotal * gstPercentage) / 100);
      const salesPrice =
        itemList[index].isWithTax == true &&
        (itemList[index].quantityCount !== undefined ||
          itemList[index].quantityCount !== "")
          ? parseFloat(totalSetAmountTotal - totalSetAmountData)
          : // : itemList[index].isWithTax == true
            // ? parseFloat(itemList[index].salesPriceValue - totalSetAmountData)
            itemList[index].salesPrice;
      const totalSetAmount =
        itemList[index].isWithTax == true
          ? parseFloat(totalAmount)
          : parseFloat(totalSetAmountData + totalAmount);
      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;

      const salesPriceValue = itemList[index].salesPriceValue;
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;
      itemList[index]["salesPrice"] =
        salesPrice && parseFloat(salesPrice).toFixed(2);
      itemList[index]["salesPriceValue"] = salesPriceValue;
      itemList[index]["taxPercentageId"] = e;
      itemList[index]["taxPercentageName"] = gstPercentage;
      itemList[index]["taxPercentageValue"] = gstPercentage;
      itemList[index]["taxValue"] = totalSetAmountData;
      itemList[index]["totalAmount"] = parseFloat(totalSetAmount).toFixed(2);
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "purchasePrice") {
      e = e.target.value;
      const totalAmountData =
        !isUndefined(itemList[index].quantityCount) && e
          ? itemList[index].quantityCount * e
          : isUndefined(itemList[index].quantityCount) && e
          ? e
          : // : isEmpty(e) && itemList[index].quantityCount
            // ? itemList[index].quantityCount
            0;

      const discountPrice = itemList[index].discountPrice
        ? parseFloat(itemList[index].discountPrice)
        : 0;
      const discountPercentage = itemList[index].discountPercentage
        ? parseFloat(itemList[index].discountPercentage)
        : 0;
      const totalAmountPrice =
        itemList[index].discountPrice &&
        parseFloat(itemList[index].discountPrice) > 0
          ? parseFloat(totalAmountData - discountPrice)
          : parseFloat(totalAmountData);
      const totalSetAmountData = itemList[index].taxPercentageValue
        ? parseFloat(
            (itemList[index].taxPercentageValue * totalAmountData) / 100
          )
        : parseFloat(
            (itemList[index].taxPercentageName * totalAmountData) / 100
          );
      const taxPercentageIdValue = itemList[index].taxPercentageId;
      const taxPercentageNameValue = itemList[index].taxPercentageName;

      const totalAmountDetails = totalSetAmountData
        ? totalAmountPrice + totalSetAmountData
        : totalAmountPrice;

      itemList[index][name] = e && parseFloat(e).toFixed(2);
      itemList[index]["discountPercentage"] = discountPercentage;
      itemList[index]["discountPrice"] = discountPrice;
      itemList[index]["taxPercentageId"] = taxPercentageIdValue;
      itemList[index]["taxPercentageNameValue"] = taxPercentageNameValue;
      itemList[index]["totalAmount"] =
        parseFloat(totalAmountDetails).toFixed(2);
      itemList[index]["taxValue"] = totalSetAmountData;
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "quantityCount") {
      e = e.target.value;
      const totalAmountData =
        !isUndefined(e) &&
        itemList[index].salesPriceValue &&
        itemList[index].isWithTax == true
          ? parseFloat(e * itemList[index].salesPriceValue)
          : isUndefined(e) &&
            itemList[index].salesPriceValue &&
            itemList[index].isWithTax == true
          ? itemList[index].salesPriceValue
          : // : isEmpty(itemList[index].salesPriceValueValue) &&
          //   e &&
          //   itemList[index].isWithTax == true
          // ? e
          !isUndefined(e) && itemList[index].salesPrice
          ? e * itemList[index].salesPrice
          : isUndefined(e) && itemList[index].salesPrice
          ? itemList[index].salesPrice
          : // : isEmpty(itemList[index].salesPriceValue) && e
            // ? e
            0;
      const discountPrice =
        itemList[index].discountPrice !== ""
          ? parseFloat(itemList[index].discountPrice)
          : 0;
      const discountTaxedPrice = parseFloat(totalAmountData - discountPrice);
      const totalTaxSetAmount =
        discountPrice !== "" && itemList[index].taxPercentageName !== null
          ? parseFloat(itemList[index].taxPercentageName) * discountTaxedPrice
          : parseFloat(itemList[index].taxPercentageName) * totalAmountData;
      const gstInclusion =
        Number(100) + Number(itemList[index].taxPercentageValue);
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? Number(totalTaxSetAmount) / Number(gstInclusion)
          : parseFloat(totalTaxSetAmount / 100);
      const salesPrice =
        itemList[index].isWithTax == true && e !== ""
          ? parseFloat(itemList[index].salesPriceValue * e - totalSetAmountData)
          : itemList[index].isWithTax == true
          ? itemList[index].salesPrice
          : parseFloat(itemList[index].salesPrice);
      const totalAmountDetails =
        itemList[index].isWithTax == true && totalSetAmountData
          ? parseFloat(discountTaxedPrice)
          : itemList[index].isWithoutTax == true && totalSetAmountData
          ? parseFloat(totalSetAmountData + discountTaxedPrice)
          : discountTaxedPrice;

      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;

      // const salesPriceValue = itemList[index].salesPriceValue;
      itemList[index][name] = e;
      itemList[index]["salesPrice"] =
        salesPrice && parseFloat(salesPrice).toFixed(2);
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;
      itemList[index]["totalAmount"] =
        totalAmountDetails && parseFloat(totalAmountDetails).toFixed(2);
      itemList[index]["taxValue"] = totalSetAmountData;
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "discountPercentage") {
      e = e.target.value;
      const totalAmountData =
        !isUndefined(itemList[index].quantityCount) &&
        itemList[index].salesPriceValue &&
        itemList[index].isWithTax == true
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].salesPriceValue
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPriceValue &&
            itemList[index].isWithTax == true
          ? itemList[index].salesPriceValue
          : // : isEmpty(itemList[index].salesPriceValue) &&
          //   itemList[index].quantityCount &&
          //   itemList[index].isWithTax == true
          // ? itemList[index].quantityCount
          !isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPrice
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].salesPrice
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPrice
          ? itemList[index].salesPrice
          : // : isEmpty(itemList[index].salesPrice) &&
            //   itemList[index].quantityCount
            // ? itemList[index].quantityCount
            0;

      const discountPrice = (e * totalAmountData) / 100;

      const discountTaxedPrice = parseFloat(totalAmountData - discountPrice);
      const totalTaxSetAmount = itemList[index].taxPercentageValue
        ? parseFloat(itemList[index].taxPercentageValue * discountTaxedPrice)
        : parseFloat(itemList[index].taxPercentageName * discountTaxedPrice);

      const gstInclusion =
        Number(100) + Number(itemList[index].taxPercentageValue);
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? Number(totalTaxSetAmount) / Number(gstInclusion)
          : parseFloat(totalTaxSetAmount / 100);
      // const salesPrice =
      //   itemList[index].isWithTax == true &&
      //   (itemList[index].quantityCount !== undefined ||
      //     itemList[index].quantityCount !== "")
      //     ? parseFloat(
      //         itemList[index].salesPriceValue -
      //           totalSetAmountData / itemList[index].quantityCount
      //       )
      //     : itemList[index].isWithTax == true
      //     ? parseFloat(itemList[index].salesPriceValue - totalSetAmountData)
      //     : itemList[index].salesPrice;
      const totalAmount =
        itemList[index].isWithTax == true
          ? parseFloat(discountTaxedPrice)
          : parseFloat(totalSetAmountData + discountTaxedPrice);
      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;
      const salesPriceValue = itemList[index].salesPriceValue;
      itemList[index][name] = e;
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;
      // itemList[index]["salesPrice"] =
      //   salesPrice && parseFloat(salesPrice).toFixed(2);
      itemList[index]["salesPriceValue"] = salesPriceValue;
      itemList[index]["discountPrice"] = discountPrice;
      itemList[index]["totalAmount"] = parseFloat(totalAmount).toFixed(2);
      itemList[index]["taxValue"] =
        totalSetAmountData && parseFloat(totalSetAmountData);
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "discountPrice") {
      e = e.target.value;
      const totalAmountData =
        !isUndefined(itemList[index].quantityCount) &&
        itemList[index].salesPriceValue &&
        itemList[index].isWithTax == true
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].salesPriceValue
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPriceValue &&
            itemList[index].isWithTax == true
          ? itemList[index].salesPriceValue
          : !isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPrice
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].salesPrice
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].salesPrice
          ? itemList[index].salesPrice
          : 0;

      // const discountPrice =
      //   e !== "" ? parseFloat(totalAmountData - e) : totalAmountData;

      const discountTaxedPrice = parseFloat(totalAmountData - e);
      const discountPercentage = (e * 100) / totalAmountData;
      const totalTaxSetAmount = itemList[index].taxPercentageValue
        ? parseFloat(itemList[index].taxPercentageValue * discountTaxedPrice)
        : parseFloat(itemList[index].taxPercentageName * discountTaxedPrice);

      const gstInclusion =
        Number(100) + Number(itemList[index].taxPercentageValue);
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? Number(totalTaxSetAmount) / Number(gstInclusion)
          : parseFloat(totalTaxSetAmount / 100);
      // const salesPrice =
      //   itemList[index].isWithTax == true &&
      //   (itemList[index].quantityCount !== undefined ||
      //     itemList[index].quantityCount !== "")
      //     ? parseFloat(
      //         itemList[index].salesPriceValue -
      //           totalSetAmountData / itemList[index].quantityCount
      //       )
      //     : itemList[index].isWithTax == true
      //     ? parseFloat(itemList[index].salesPriceValue - totalSetAmountData)
      //     : itemList[index].salesPrice;
      const totalAmount =
        itemList[index].isWithTax == true
          ? parseFloat(discountTaxedPrice)
          : parseFloat(totalSetAmountData + discountTaxedPrice);
      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;
      const salesPriceValue = itemList[index].salesPriceValue;
      itemList[index][name] = e;
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;
      // itemList[index]["salesPrice"] =
      //   salesPrice && parseFloat(salesPrice).toFixed(2);
      itemList[index]["salesPriceValue"] = salesPriceValue;
      itemList[index]["discountPercentage"] =
        discountPercentage !== ""
          ? parseFloat(discountPercentage).toFixed(2)
          : discountPercentage;
      itemList[index]["totalAmount"] = parseFloat(totalAmount).toFixed(2);
      itemList[index]["taxValue"] = totalSetAmountData;
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "totalAmount") {
      e = e.target.value;
      itemList[index][name] = e && parseFloat(e).toFixed(2);
      // itemList[index][name] = e
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
  };

  //add items new row
  const addItemsNew = () => {
    setRenderPage(!renderPage);
    setItemSelectedRows([
      ...itemSelectedRows,
      {
        itemName: "",
        itemChecked: "",
        itemDescription: "",
        serialDetails: [],
        batchDetails: [],
        itemNameValue: "",
        itemUpdateId: "",
        barcode: "",
        barcodeName: "",
        barcodeList: "",
        grade: "",
        gradeName: "",
        qty: "",
        serialId: "",
        ramId: "",
        ramName: "",
        totalDiscountAmount: "",
        model: "",
        brand: "",
        brandName: "",
        imeiCode: "",
        salesPrice: "",
        purchasePrice: "",
        discountPrice: "",
        discountPercentage: "",
        totalAmount: "",
        stockQTY: "",
        stockAge: "",
        createdDate: "",
        _id: "",
        index: "",
        action: "",
        status: "",
      },
    ]);
  };

  //Calculate totals
  const calculateTotals = (rows) => {
    let salesPrice = 0;
    let purchasePrice = 0;
    let discountPrice = 0;
    let totalAmount = 0;
    let taxValue = 0;

    rows.forEach((row) => {
      salesPrice += parseFloat(row.salesPrice) || 0;
      purchasePrice += parseFloat(row.purchasePrice) || 0;
      discountPrice += parseFloat(row.discountPrice) || 0;
      totalAmount += parseFloat(row.totalAmount) || 0;
      taxValue += row.taxValue || 0;
    });

    return { salesPrice, purchasePrice, discountPrice, totalAmount, taxValue };
  };

  const [totals, setTotals] = React.useState({
    salesPrice: 0,
    purchasePrice: 0,
    discountPrice: 0,
    totalAmount: 0,
    taxValue: 0,
  });
  const taxData =
    itemSelectedRows &&
    itemSelectedRows.length > 0 &&
    itemSelectedRows[0].itemId &&
    itemSelectedRows.reduce((acc, item) => {
      const taxValue =
        updatedData !== undefined && item.taxPercentageValue
          ? item.taxPercentageValue
          : item && item.taxPercentageValue
          ? item.taxPercentageValue
          : item &&
            item.taxPercentageName &&
            item.taxPercentageName.includes("%")
          ? item.taxPercentageName.replace("%", "")
          : item.taxPercentageValue;
      // : item.taxPercentageName && item.taxPercentageName.replace("%", "");
      const taxValueArray = taxValue && taxValue;

      item.taxPercentageName = taxValueArray;

      if (!acc[item.taxPercentageName]) {
        acc[item.taxPercentageName] = { count: 0, totalSum: 0 };
      }
      acc[item.taxPercentageName].count += 1;
      acc[item.taxPercentageName].totalSum += item.taxValue;
      return acc;
    }, {});

  // Common taxes (appear more than once) with their total sum
  const commonTaxes =
    taxData !== undefined
      ? Object.keys(taxData)
          .filter((tax) => taxData[tax].count > 1)
          .map((tax) => {
            return {
              tax: Number(tax),
              totalSum: taxData[tax].totalSum,
            };
          })
      : [];
  // Unique taxes (appear only once)
  const uniqueTaxes =
    taxData !== undefined
      ? Object.keys(taxData)
          .filter((tax) => taxData[tax].count === 1)
          .map((tax) => {
            return {
              tax: Number(tax),
              totalSum: taxData[tax].totalSum,
            };
          })
      : [];
  useEffect(() => {
    const newTotals = calculateTotals(itemSelectedRows);
    setTotals(newTotals);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemSelectedRows, renderPage]);

  //Category validations
  const [isCategoryButtonDisabled, setIsCategoryButtonDisabled] =
    useState(false);
  const [categoryValidations, setCategoryValidations] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [categoryAdditionalFields, setCategoryAdditionalFields] = useState("");
  const [description, setDescription] = useState("");
  const [shortCode, setShortCode] = useState("");
  //category api integrations
  const createCategory = () => {
    if (!isEmpty(categoryName)) {
      setIsCategoryButtonDisabled(true);
      setTimeout(() => {
        setIsCategoryButtonDisabled(false);
      }, 6000);
      const categoryList = {
        categoryName: categoryName,
        organizationId: organizationId,
        shortCode: shortCode,
        description: description,
        createdBy: !isEmpty(userNameDetails) ? userNameDetails.user._id : "",
      };

      dispatch(createCategoryList(categoryList));
      setTimeout(() => {
        dispatch(loadCategory(salesInvoiceList));
        setItemCategoryModal(false);
        toast.success("Category Created Successfully");
      }, 1000);
    } else {
      setCategoryValidations(true);
    }
  };

  //tds & tcs
  const [tdsRateModal, setTdsRateModal] = useState(false);
  const [tcsRateModal, setTcsRateModal] = useState(false);

  const addItem = () => {
    setTcsRateModal(true);
  };

  //party vendor state modal section
  const [billingStateData, setBillingStateData] = useState([]);
  const [billingPincode, setBillingPincode] = useState("");

  //create party modal states
  const [sameAs, setSameAs] = useState("");
  const [salesUpdateId, setSalesUpdateId] = useState("");
  const [stateData, setStateData] = useState([]);
  const [pincode, setPincode] = useState("");
  const [partyModal, setPartyModal] = useState(false);
  const [createPartyModal, setCreatePartyModal] = useState(false);
  const [addAddressShow, setAddAddressShow] = useState(false);
  const [addGstShow, setAddGstShow] = useState(false);

  const [partyModalData, setPartyModalData] = useState({
    mobile: "",
    partyName: "",
    cityName: "",
    gstIn: "",
    billingAddress: "",
    totalAddress: "",
    state: "",
    billingCityName: "",
    billingAddressValue: "",
    totalBillingAddress: "",
    billingState: "",
    vendorId: "",
    partyId: "",
    _id: "",
  });
  //parties rows
  const [vendorRows, setVendorRows] = useState([
    {
      partyName: "",
      partyNameValue: "",
      partyCode: "",
      mobileNo: "",
      billingAddress: [],
      shippingAddress: [],
      openingbalanceType: "",
      _id: "",
      state: "",
      currentBalance: "",
      status: "",
    },
  ]);

  const vendorDataTable =
    parties_list && parties_list.length > 0
      ? parties_list.map((data, index) => {
          return {
            index: index + 1,
            billingAddress: data.billingAddress,
            shippingAddress: data.shippingAddress,
            _id: data._id,
            creditBalance: data.creditBalance,
            mobileNo: data.mobileNo,
            currentBalance: data.currentBalance,
            openingbalanceType: data.openingbalanceType,
            partyName: data.partyName ? data.partyName : "--",
            creditLimit: data.creditLimit ? data.creditLimit : "--",
            displayName: data.displayName ? data.displayName : "--",
            status: data.status,
            updatedAt: data.updatedAt,
          };
        })
      : [];

  useEffect(() => {
    if (vendorDataTable && vendorDataTable.length > 0) {
      setVendorRows(vendorDataTable);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parties_list]);

  const [itemCreated, setItemCreated] = useState(false);
  const handleItemCreate = (data) => {
    setItemCreated(data);
  };
  //api loader
  useEffect(() => {
    if (itemCreated === true) {
      setItemCreated(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemCreated]);

  //data table
  const [search, setSearch] = useState("");
  const [tableLoading, setTableLoading] = useState(false);

  const handleSearch = (event) => {
    const filteredRows =
      vendorDataTable.length > 0
        ? vendorDataTable.filter((row) => {
            return row.partyName.toLowerCase().includes(event.target.value);
          })
        : [];
    setSearch(event.target.value);
    setVendorRows(filteredRows);
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  const purchasePartyData = {
    organizationId: organizationId,
    partyName: partyModalData.partyName,
    mobileNo: partyModalData.mobile ? partyModalData.mobile : "",

    placeofSupply: partyModalData.cityName ? partyModalData.cityName : "",

    billingAddress: [
      {
        address1: partyModalData.billingAddress,
        // address2: "Suite 456",
        country: "India",
        state: stateData,
        pincode: pincode,
        city: partyModalData.cityName,
      },
    ],
    createdBy: userId,
  };

  const purchasePartyObj = Object.keys(purchasePartyData).forEach(
    (k) => !purchasePartyData[k] && delete purchasePartyData[k]
  );
  const purchaseUpdatePartyData = {
    vendorId: partyModalData._id,
    organizationId: organizationId,
    partyName: partyModalData.partyName,
    mobileNo: partyModalData.mobile ? partyModalData.mobile : "",

    placeofSupply: partyModalData.cityName ? partyModalData.cityName : "",

    billingAddress: [
      {
        address1: partyModalData.billingAddressValue,
        // address2: "Suite 456",
        country: "India",
        state: billingStateData,
        pincode: billingPincode,
        city: partyModalData.billingCityName,
      },
    ],
    createdBy: userId,
  };

  const purchaseUpdatePartyObj = Object.keys(purchaseUpdatePartyData).forEach(
    (k) => !purchaseUpdatePartyData[k] && delete purchaseUpdatePartyData[k]
  );

  console.log(purchasePartyObj, "purchasePartyObj");
  console.log(purchaseUpdatePartyObj, "purchaseUpdatePartyObj");

  const [validations, setValidations] = useState(false);
  //create items list
  const [isPartyButtonDisabled, setIsPartyButtonDisabled] = useState(false);

  const createPartiesApi = () => {
    setAddAddressShow(true);
    if (
      !isEmpty(partyModalData.partyName) &&
      !isEmpty(partyModalData.billingAddress) &&
      !isEmpty(partyModalData.mobile) &&
      !isEmpty(pincode) &&
      !isEmpty(stateData)
    ) {
      setIsPartyButtonDisabled(true);

      setTimeout(() => {
        setIsPartyButtonDisabled(false);
      }, 5000);
      dispatch(createPartiesList(purchasePartyData));
      setTimeout(() => {
        dispatch(loadParties(salesInvoiceList));
        toast.success("Customer Added Successfully");
        setCreatePartyModal(false);
        setValidations(false);
      }, 2000);
    } else {
      setValidations(true);
    }
  };
  //create items list
  const updatePartiesApi = () => {
    setAddAddressShow(true);

    if (
      !isEmpty(partyModalData.vendorName) &&
      !isEmpty(partyModalData.billingAddress) &&
      !isEmpty(stateData) &&
      !isEmpty(pincode)
    ) {
      setIsPartyButtonDisabled(true);

      setTimeout(() => {
        setIsPartyButtonDisabled(false);
      }, 5000);
      dispatch(updatePartiesList(purchaseUpdatePartyData));

      setTimeout(() => {
        dispatch(loadParties(salesInvoiceList));
        toast.success("Customer Updated Successfully");
        setCreatePartyModal(false);
      }, 2000);
    } else {
      setValidations(true);
    }
  };

  //settings States data
  const [invoiceShow, setInvoiceShow] = useState(false);
  const [settingsFieldModal, setSettingsFieldModal] = useState(false);
  const [purchasePriceShow, setPurchasePriceShow] = useState(false);
  // const [invoiceTheme, setInvoiceTheme] = useState([]);

  const handleCancel = () => {
    setSettingsFieldModal(false);
  };

  //create party modal states

  const handleModalChange = (e) => {
    // setPartyModalData({
    //   ...partyModalData,
    //   [e.target.name]: e.target.value,
    // });
    const { name, value } = e.target;

    const validationRules = {
      // mobileNumber: /^[0-9]*$/, // Only numeric characters allowed
      mobile: /^[0-9]\d*\.?\d*$/,
    };
    if (validationRules[name]) {
      if (validationRules[name].test(value) || value === "") {
        setPartyModalData({
          ...partyModalData,
          [name]: value,
        });
      }
    } else {
      setPartyModalData({
        ...partyModalData,
        [name]: value,
      });
    }
  };

  //Image upload
  // const getBase64 = (file) =>
  //   new Promise((resolve, reject) => {
  //     const reader = new FileReader();
  //     reader.readAsDataURL(file);
  //     reader.onload = () => resolve(reader.result);
  //     reader.onerror = (error) => reject(error);
  //   });

  // const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [fileList, setFileList] = useState([]);

  // const handlePreview = async (file) => {
  //   if (!file.url && !file.preview) {
  //     file.preview = await getBase64(file.originFileObj);
  //   }
  //   setPreviewImage(file.url || file.preview);
  //   setPreviewOpen(true);
  // };

  const handleImageChange = ({ fileList: newFileList }) => {
    var fileArrayDetails =
      newFileList && newFileList.length > 0 ? newFileList[0].originFileObj : "";
    // var teamUploadValue = fileList;
    var formData = new FormData();
    formData.append("file", fileArrayDetails);
    setTimeout(() => {
      api
        .post(`/img/upload`, formData)
        .then(async (res) => {
          if (res && res.data) {
            // teamUploadValue.push(res.data);
            // toast.success("Image Uploaded successfully");
            setPreviewImage([res.data.file]);
            await setFileList([res.data.file]);
          }
        })
        .catch((error) => {
          toast.error(
            `${
              !isEmpty(error) && error.response && error.response.data
                ? error.response.data.error
                : ""
            }`
          );
        });
    }, 1000);
  };
  const uploadButton = (
    <button
      style={{
        border: 0,
        background: "none",
      }}
      type="button"
    >
      <PlusOutlined />
      <div
        style={{
          marginTop: 8,
        }}
      >
        Add Signature
      </div>
    </button>
  );

  //total price section
  const roundOffFinalValues = totalSectionData.autoRoundOffValue
    ? parseFloat(totalSectionData.autoRoundOffValue)
    : "";
  const additionalChargesFinalValues = totalSectionData.additionalCharges
    ? parseFloat(totalSectionData.additionalCharges)
    : "";
  const dicountAmountValues = totalSectionData.discountAmount
    ? parseFloat(totalSectionData.discountAmount)
    : "";

  //Po net amount
  const discountFinalAmount =
    autoRoundOffMethod.value == "reduce" &&
    (additionalChargesFinalValues == "" ||
      totalSectionData.additionalCharges == null)
      ? parseFloat(totals.totalAmount - roundOffFinalValues)
      : autoRoundOffMethod.value == "reduce" &&
        (additionalChargesFinalValues !== "" ||
          additionalChargesFinalValues !== null)
      ? parseFloat(
          totals.totalAmount +
            additionalChargesFinalValues -
            roundOffFinalValues
        )
      : additionalChargesFinalValues == ""
      ? parseFloat(totals.totalAmount + roundOffFinalValues)
      : autoRoundOffMethod.value == "add" &&
        additionalChargesFinalValues !== "" &&
        roundOffFinalValues !== ""
      ? parseFloat(
          totals.totalAmount +
            additionalChargesFinalValues +
            roundOffFinalValues
        )
      : autoRoundOffMethod.value == "add" &&
        (additionalChargesFinalValues === "" ||
          additionalChargesFinalValues === null) &&
        (roundOffFinalValues === "" || roundOffFinalValues === null)
      ? parseFloat(totals.totalAmount)
      : autoRoundOffMethod.value == "add" &&
        (additionalChargesFinalValues !== "" ||
          additionalChargesFinalValues !== null) &&
        (roundOffFinalValues === "" || roundOffFinalValues === null)
      ? parseFloat(totals.totalAmount + additionalChargesFinalValues)
      : autoRoundOffMethod.value == "add" &&
        (additionalChargesFinalValues === "" ||
          additionalChargesFinalValues === null) &&
        (roundOffFinalValues !== "" || roundOffFinalValues !== null)
      ? parseFloat(totals.totalAmount + roundOffFinalValues)
      : parseFloat(
          totals.totalAmount +
            additionalChargesFinalValues +
            roundOffFinalValues
        );
  const roundOffFinalWithTotal =
    autoRoundOffMethod.value == "reduce"
      ? parseInt(totals.totalAmount - roundOffFinalValues)
      : parseInt(totals.totalAmount + roundOffFinalValues);

  const netAmount =
    itemSelectedRows &&
    itemSelectedRows.length > 0 &&
    (totalSectionData.additionalCharges == "" ||
      totalSectionData.additionalCharges == null) &&
    (totalSectionData.autoRoundOffValue == "" ||
      totalSectionData.autoRoundOffValue == null) &&
    (totalSectionData.discountAmount == "" ||
      totalSectionData.discountAmount == null)
      ? totals.totalAmount
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges == "" &&
        totalSectionData.autoRoundOffValue == "" &&
        totalSectionData.discountAmount != "" &&
        discount.value === "Display Before Tax"
      ? parseFloat(discountFinalAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges == "" &&
        totalSectionData.autoRoundOffValue == "" &&
        totalSectionData.discountAmount != "" &&
        discount.value !== "Display Before Tax"
      ? parseFloat(discountFinalAmount - totalSectionData.discountAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges !== "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount !== "" &&
        discount.value === "Display Before Tax"
      ? parseFloat(discountFinalAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges !== "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount !== "" &&
        discount.value !== "Display Before Tax"
      ? parseFloat(discountFinalAmount - totalSectionData.discountAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges == "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount !== "" &&
        discount.value === "Display Before Tax"
      ? parseInt(roundOffFinalWithTotal)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges == "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount !== "" &&
        discount.value !== "Display Before Tax"
      ? parseInt(roundOffFinalWithTotal - totalSectionData.discountAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges !== "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount == ""
      ? discountFinalAmount
      : itemSelectedRows.length > 0 &&
        isEmpty(totalSectionData.additionalCharges) &&
        totalSectionData.autoRoundOffValue !== "" &&
        isEmpty(totalSectionData.discountAmount)
      ? roundOffFinalWithTotal
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges &&
        isEmpty(totalSectionData.autoRoundOffValue) &&
        totalSectionData.discountAmount !== "" &&
        discount.value === "Display Before Tax"
      ? parseFloat(totals.totalAmount + additionalChargesFinalValues)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges &&
        isEmpty(totalSectionData.autoRoundOffValue) &&
        totalSectionData.discountAmount !== "" &&
        discount.value !== "Display Before Tax"
      ? parseFloat(
          totals.totalAmount +
            additionalChargesFinalValues -
            dicountAmountValues
        )
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges &&
        isEmpty(totalSectionData.autoRoundOffValue) &&
        isEmpty(totalSectionData.discountAmount)
      ? parseFloat(totals.totalAmount + additionalChargesFinalValues)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges &&
        !isEmpty(updatedData) &&
        isEmpty(totalSectionData.autoRoundOffValue) &&
        isEmpty(totalSectionData.discountAmount)
      ? parseInt(totals.totalAmount + totalSectionData.additionalCharges)
      : itemSelectedRows.length > 0 &&
        isEmpty(totalSectionData.additionalCharges) &&
        totalSectionData.autoRoundOffValue !== "" &&
        !isEmpty(totalSectionData.discountAmount) &&
        discount.value === "Display Before Tax"
      ? parseInt(roundOffFinalWithTotal)
      : itemSelectedRows.length > 0 &&
        isEmpty(totalSectionData.additionalCharges) &&
        totalSectionData.autoRoundOffValue !== "" &&
        !isEmpty(totalSectionData.discountAmount) &&
        discount.value !== "Display Before Tax"
      ? parseInt(roundOffFinalWithTotal - dicountAmountValues)
      : 0;
  const totalBalanceAmount =
    netAmount && (amountPaid !== null || amountPaid !== "")
      ? parseFloat(netAmount - amountPaid)
      : 0;

  // const diffAmount = parseInt(netAmount - amountPaid);
  // const initialAmount = diffAmount !== 0 ? amountPaid : 0;
  const fullyPaidValue =
    fullyPaid == "" ? false : fullyPaid == false ? false : false;
  const totalAmountRoundoff = Math.round(netAmount);

  //Po add api payloads
  const salesInvoiceListData = {
    partyId: partyModalData._id,
    organizationId: organizationId,
    // billerId: biller,
    salesinvoiceNo: poNo,
    salesinvoiceDate: poDate,
    qeId: pageMode == "create" ? salesUpdateId : "",
    orginvoiceNo: orgInvoiceNo ? orgInvoiceNo : 1,
    isType:
      prefix_settings_list && prefix_settings_list.isEnable === true
        ? "isSales"
        : "",
    isIGST: stateId !== partyModalData.billingState ? true : "false",
    financialyearId: financialyearId,
    vendorPhone: partyModalData.mobile,
    vendorAddress: partyModalData.billingAddressValue,
    vendorName: partyModalData.partyName,
    vendorEmail: partyModalData.email,
    vendorCity: partyModalData.billingCityName,
    vendorStateId: partyModalData.billingState,
    vendorPincode: pincode,
    paymentTerms: paymentTerms,
    dueDate: validDate,
    bankAccountId:
      bankDetails.value !== undefined && bankDetails.value !== ""
        ? bankDetails.value
        : "",
    items:
      itemSelectedRows.length > 0
        ? itemSelectedRows.map((data) => {
            if (data && data.serialDetails.length > 0) {
              return {
                serialIds:
                  data.serialDetails.length > 0
                    ? data.serialDetails.map((serial) => serial._id)
                    : [],
                // itemName: data.itemName,
                hsn: data.hsnCode ? data.hsnCode : "--",
                qty: data.quantityCount,
                itemId: data._id,
                isIGST: stateId !== partyModalData.billingState ? true : false,
                priceofitem: data.salesPrice && parseFloat(data.salesPrice),
                discount: data.discountPrice && parseFloat(data.discountPrice),
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                tax: data.taxValue && parseFloat(data.taxValue).toFixed(2),
                amount: data.totalAmount && parseFloat(data.totalAmount),
              };
            } else if (
              (updatedData !== undefined &&
                data.batchDetails &&
                data.batchDetails.length > 0) ||
              (data.batchDetails && data.batchDetails.length > 0)
            ) {
              return {
                batchId:
                  updatedData !== undefined &&
                  updatedData.items &&
                  updatedData.items.length > 0
                    ? data.batchDetails[0]._id
                    : data.batchDetails.length > 0
                    ? data.batchDetails[0]._id
                    : [],
                // itemName: data.itemName,
                hsn: data.hsnCode ? data.hsnCode : "--",
                itemId: data._id,
                qty: data.quantityCount,
                isIGST: stateId !== partyModalData.billingState ? true : false,
                priceofitem: data.salesPrice && parseFloat(data.salesPrice),
                discount: data.discountPrice && parseFloat(data.discountPrice),
                tax: data.taxValue && parseFloat(data.taxValue).toFixed(2),
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                amount: data.totalAmount && parseFloat(data.totalAmount),
              };
            } else {
              return {
                // itemName: data.itemName,
                hsn: data.hsnCode ? data.hsnCode : "--",
                itemId: data._id,
                qty: data.quantityCount,
                priceofitem: data.salesPrice && parseFloat(data.salesPrice),
                discount: data.discountPrice && parseFloat(data.discountPrice),
                tax: data.taxValue && parseFloat(data.taxValue).toFixed(2),
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                isIGST: stateId !== partyModalData.billingState ? true : false,
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                amount: data.totalAmount && parseFloat(data.totalAmount),
              };
            }
          })
        : [],
    charges:
      totalSectionData.additionalCharges !== ""
        ? [
            {
              chargeName: totalSectionData.chargesData
                ? totalSectionData.chargesData
                : "",
              chargeAmount: totalSectionData.additionalCharges,
            },
          ]
        : [],
    subtotaltax: totals.taxValue,
    subtotaldiscount: totals.discountPrice,
    subtotalamount: totals.totalAmount,
    // individualtotalDiscount: totals.discountPrice ? totals.discountPrice : 0,
    discountPercentage: totalSectionData.discountPercent
      ? totalSectionData.discountPercent
      : 0,
    discountAmount: totalSectionData.discountAmount
      ? totalSectionData.discountAmount
      : 0,
    totalAmount: netAmount,
    authorizedsignatur: fileList ? fileList[0] : "",
    notes: notes,
    termsandconditions: termsConditions,
    amountreceived:
      fullyPaid === true
        ? netAmount
        : amountPaid && fullyPaidValue === false
        ? parseFloat(amountPaid)
        : "null",
    amountreceivedmode: amountPaidList.value,
    accountId:
      amountPaidList.value !== "66c9bd5ab3fca462ca48a87e"
        ? accountDetails.value
        : "",
    balanceAmount:
      fullyPaid === true ? 0 : totalBalanceAmount > 0 ? totalBalanceAmount : 0,
    // isTcs: applyTcs === true ? applyTcs : false,
    // tcsRate: applyTcs === true ? tcsAmount : 0,
    markasfullypaid: fullyPaid === true ? true : "false",
    autoroundoff: autoRoundOff === true ? true : "false",
    isautoroundoffadd:
      autoRoundOff === false && autoRoundOffMethod.value == "add"
        ? true
        : "false",
    isautoroundoffreduce:
      autoRoundOff === false && autoRoundOffMethod.value == "reduce"
        ? true
        : "false",
    autoroundoffamount:
      autoRoundOff === false && totalSectionData.autoRoundOffValue !== ""
        ? parseFloat(totalSectionData.autoRoundOffValue)
        : autoRoundOff === true && totalSectionData.autoRoundOffValue !== 0
        ? parseFloat(totalSectionData.autoRoundOffValue)
        : "null",
    displayBeforeTax:
      discount && discount.value === "Display Before Tax" ? true : false,
    displayAfterTax:
      discount && discount.value === "Display After Tax" ? true : false,

    // initialAmount: parseInt(initialAmount),
    // isCreditused: creditNote == true ? true : false,
    // creditAmount:
    //   credit_note_list && credit_note_list.creditAmount && creditNote == true
    //     ? credit_note_list.creditAmount
    //     : 0,
    createdBy: userId,
  };
  //update objects
  const salesInvoiceUpdateListData = {
    siId: salesUpdateId,
    organizationId: organizationId,
    salesinvoiceNo: poNo,
    salesinvoiceDate: poDate,
    orginvoiceNo: orgInvoiceNo ? orgInvoiceNo : 1,
    partyId: partyModalData.vendorId,
    financialyearId: financialyearId,
    vendorPhone: partyModalData.mobile,
    vendorAddress: partyModalData.billingAddressValue,
    vendorName: partyModalData.partyName,
    vendorEmail: partyModalData.email,
    vendorCity: partyModalData.billingCityName,
    vendorStateId: partyModalData.billingState,
    vendorPincode: pincode,
    paymentTerms: paymentTerms,
    dueDate: validDate,
    bankAccountId:
      bankDetails.value !== undefined && bankDetails.value !== ""
        ? bankDetails.value
        : "",
    isType:
      prefix_settings_list && prefix_settings_list.isEnable === true
        ? "isSales"
        : "",
    isIGST: stateId !== partyModalData.billingState ? true : "false",
    items:
      itemSelectedRows.length > 0
        ? itemSelectedRows.map((data) => {
            if (data && data.serialDetails.length > 0) {
              return {
                serialIds:
                  data.serialDetails.length > 0
                    ? data.serialDetails.map((serial) => serial._id)
                    : [],
                // itemName: data.itemName,
                itemId: data.itemId,
                _id: data.itemUpdateId,
                hsn: data.hsnCode ? data.hsnCode : "--",
                qty: data.quantityCount,
                priceofitem: data.salesPrice && parseFloat(data.salesPrice),
                discount: data.discountPrice && parseFloat(data.discountPrice),
                tax: data.taxValue && parseFloat(data.taxValue).toFixed(2),
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                isIGST: stateId !== partyModalData.billingState ? true : false,
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                amount: data.totalAmount && parseFloat(data.totalAmount),
              };
            } else if (
              updatedData !== undefined
                ? data.batchDetails.length > 0
                : data.batchDetails.length > 0
            ) {
              return {
                batchId:
                  data.batchDetails.length > 0
                    ? data.batchDetails[0]._id
                    : updatedData !== undefined &&
                      data.batchDetails &&
                      data.batchDetails.length > 0
                    ? data.batchDetails
                    : [],
                // itemName: data.itemName,
                hsn: data.hsnCode ? data.hsnCode : "--",
                itemId: data.itemId,
                _id: data.itemUpdateId,
                qty: data.quantityCount,
                priceofitem: data.salesPrice && parseFloat(data.salesPrice),
                discount: data.discountPrice && parseFloat(data.discountPrice),
                tax: data.taxValue && parseFloat(data.taxValue).toFixed(2),
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                isIGST: stateId !== partyModalData.billingState ? true : false,
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                amount: data.totalAmount && parseFloat(data.totalAmount),
              };
            } else {
              return {
                // itemName: data.itemName,
                hsn: data.hsnCode ? data.hsnCode : "--",
                itemId: data.itemId,
                _id: data.itemUpdateId,
                qty: data.quantityCount,
                priceofitem: data.salesPrice && parseFloat(data.salesPrice),
                discount: data.discountPrice && parseFloat(data.discountPrice),
                tax: data.taxValue && parseFloat(data.taxValue).toFixed(2),
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                isIGST: stateId !== partyModalData.billingState ? true : false,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                amount: data.totalAmount && parseFloat(data.totalAmount),
              };
            }
          })
        : [],
    charges:
      totalSectionData.additionalCharges !== "" &&
      totalSectionData.chargeId == ""
        ? [
            {
              chargeAmount: totalSectionData.additionalCharges,
              chargeName: totalSectionData.chargesData,
            },
          ]
        : totalSectionData.additionalCharges !== "" &&
          totalSectionData.chargeId !== ""
        ? [
            {
              chargeAmount: totalSectionData.additionalCharges,
              chargeName: totalSectionData.chargesData,
              _id: totalSectionData.chargeId,
            },
          ]
        : [],
    subtotaltax: totals.taxValue,
    subtotaldiscount: totals.discountPrice,
    subtotalamount: totals.totalAmount,
    // individualtotalDiscount: totals.discountPrice ? totals.discountPrice : 0,
    discountPercentage: totalSectionData.discountPercent
      ? totalSectionData.discountPercent
      : 0,
    discountAmount: totalSectionData.discountAmount
      ? totalSectionData.discountAmount
      : 0,
    totalAmount: netAmount,
    authorizedsignatur: fileList ? fileList[0] : "",
    notes: notes,
    termsandconditions: termsConditions,
    amountreceived:
      fullyPaid === true
        ? netAmount
        : amountPaid && fullyPaidValue === false
        ? parseFloat(amountPaid)
        : "null",
    amountreceivedmode: amountPaidList.value,
    accountId:
      amountPaidList.value !== "66c9bd5ab3fca462ca48a87e"
        ? accountDetails.value
        : "",
    balanceAmount:
      fullyPaid === true ? 0 : totalBalanceAmount > 0 ? totalBalanceAmount : 0,
    isTcs: applyTcs === true ? applyTcs : false,
    tcsRate: applyTcs === true ? tcsAmount : 0,
    markasfullypaid: fullyPaid === true ? true : "false",
    autoroundoff: autoRoundOff === true ? true : "false",
    isautoroundoffadd:
      autoRoundOff === false && autoRoundOffMethod.value == "add"
        ? true
        : "false",
    isautoroundoffreduce:
      autoRoundOff === false && autoRoundOffMethod.value == "reduce"
        ? true
        : "false",
    autoroundoffamount:
      autoRoundOff === false && totalSectionData.autoRoundOffValue !== ""
        ? parseFloat(totalSectionData.autoRoundOffValue)
        : autoRoundOff === true && totalSectionData.autoRoundOffValue !== 0
        ? parseFloat(totalSectionData.autoRoundOffValue)
        : // : autoRoundOff === true && withAutoRoundoffAmount !== 0 && totalSectionData.autoRoundOffValue !== ""
          // ? withAutoRoundoffAmount
          // : autoRoundOff === true && withAutoRoundoffAmount == 0
          // ? "0"
          "null",
    displayBeforeTax:
      discount && discount.value === "Display Before Tax" ? true : "false",
    displayAfterTax:
      discount && discount.value === "Display After Tax" ? true : "false",
    updatedBy: userId,
  };

  const salesPriceMandatory =
    itemSelectedRows && itemSelectedRows.length > 0
      ? itemSelectedRows.filter(
          (data) =>
            data.salesPrice == null ||
            data.salesPrice == "" ||
            data.salesPrice == "0.00" ||
            data.salesPrice == undefined
        )
      : [];

  const qtyMandatory =
    itemSelectedRows && itemSelectedRows.length > 0
      ? itemSelectedRows.filter(
          (data) => data.quantityCount == 0 || data.quantityCount == ""
        )
      : [];
  //Create purchase orders
  const createSalesInvoiceApi = () => {
    if (
      simpleValidator.current.allValid() &&
      partyModalData.billingAddressValue &&
      salesPriceMandatory.length == 0 &&
      qtyMandatory.length == 0 &&
      itemSelectedRows.length > 0 &&
      itemSelectedRows[0].itemId
    ) {
      setIsButtonDisabled(true);
      setTimeout(() => {
        setIsButtonDisabled(false);
      }, 8000);
      salesInvoiceListData.isautoroundoffadd =
        autoRoundOff === false &&
        salesInvoiceListData.isautoroundoffadd !== "false"
          ? true
          : false;
      salesInvoiceListData.isIGST =
        salesInvoiceListData.isIGST !== "false" ? true : false;
      salesInvoiceListData.isautoroundoffreduce =
        autoRoundOff === false &&
        salesInvoiceListData.isautoroundoffreduce !== "false"
          ? true
          : false;
      if (salesInvoiceListData.bankAccountId === "") {
        delete salesInvoiceListData.bankAccountId;
      }
      if (salesInvoiceListData.accountId === "") {
        delete salesInvoiceListData.accountId;
      }
      salesInvoiceListData.balanceAmount =
        salesInvoiceListData.balanceAmount === 0
          ? 0
          : salesInvoiceListData.balanceAmount;
      salesInvoiceListData.amountreceived =
        salesInvoiceListData.amountreceived !== "null"
          ? salesInvoiceListData.amountreceived
          : 0;
      salesInvoiceListData.autoroundoffamount =
        salesInvoiceListData.autoroundoffamount === "null"
          ? 0
          : salesInvoiceListData.autoroundoffamount;
      salesInvoiceListData.markasfullypaid =
        salesInvoiceListData.markasfullypaid !== "false" ? true : false;
      salesInvoiceListData.autoroundoff =
        salesInvoiceListData.autoroundoff !== "false" ? true : false;
      api
        .post("/org/createsalesinvoice", salesInvoiceListData)
        .then((res) => {
          toast.success("Sales Invoice created successfully ");
          dispatch(loadSalesInvoice(salesInvoiceList));
          setTimeout(() => {
            history.push("/sales-invoice");
          }, 1500);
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
          return Promise.reject(error);
        });
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
      if (
        !isEmpty(partyModalData.billingAddressValue) &&
        salesPriceMandatory.length == 0 &&
        qtyMandatory.length == 0
      ) {
        console.log("no error");
      } else {
        setIsButtonDisabled(true);
        setTimeout(() => {
          setIsButtonDisabled(false);
        }, 3000);
        toast.error(
          `${
            isEmpty(partyModalData.billingAddressValue) &&
            salesPriceMandatory.length == 0 &&
            qtyMandatory.length == 0 &&
            itemSelectedRows.length > 0 &&
            itemSelectedRows[0].itemId !== ""
              ? "Billing to field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId === ""
              ? "Items need to selected for sales invoice"
              : isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId === ""
              ? "Billing to, Items need to selected for sales invoice"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId !== "" &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Sales Price, Qty field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Qty field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length == 0
              ? "Sales Price field is required"
              : isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Billing to, Qty field is required"
              : isEmpty(partyModalData.billingAddressValue) &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Billing, Sales price, Qty field is required"
              : ""
          }`
        );
      }
    }
  };

  const clearFields = () => {
    setPartyModalData({
      ...partyModalData,
      _id: "",
      partyName: "",
      mobile: "",
      totalAddress: "",
      billingAddress: "",
      cityName: "",
      state: "",
      billingAddressValue: "",
      billingCityName: "",
      billingState: "",
      vendorId: updatedData ? updatedData.partyId : "",
    });
    setBillingStateData("");
    setBillingPincode("");
    setOrgInvoiceNo("");
    setPoDate(poDateValue);
    setValidDate(validDateValue);
    setPaymentTerms(paymentTermsOnly + 1);
    setAutoRoundOff(false);
    setAutoRoundOffMethod({
      label: "+ Add",
      value: "add",
    });
    setFullyPaid(false);
    dispatch(loadSalesInvoiceRecordsMetaData());

    setItemSelectedRows([]);
    setNotesOpen(false);
    setNotes(false);
    setTermsOpen(false);

    setAdditionalChargesOpen(false);

    setTermsConditions("");

    setAmountPaid("");

    //total section data
    setTotalSectionData({
      ...totalSectionData,
      totalAmount: "",
      autoRoundOffValue: "",
      chargesData: "",
      additionalCharges: "",
      chargeId: "",
    });
    setAutoRoundOffMethod([]);
    setAdditionalOptions("");
    setFileList([]);
    setUpdatePreviewImage("");
    setPreviewImage("");
  };

  //Create purchase orders
  const createSalesNewInvoiceApi = () => {
    if (
      simpleValidator.current.allValid() &&
      partyModalData.billingAddressValue &&
      salesPriceMandatory.length == 0 &&
      qtyMandatory.length == 0 &&
      itemSelectedRows.length > 0 &&
      itemSelectedRows[0].itemId
    ) {
      setIsButtonDisabled(true);
      setTimeout(() => {
        setIsButtonDisabled(false);
      }, 8000);
      salesInvoiceListData.isautoroundoffadd =
        autoRoundOff === false &&
        salesInvoiceListData.isautoroundoffadd !== "false"
          ? true
          : false;
      salesInvoiceListData.isIGST =
        salesInvoiceListData.isIGST !== "false" ? true : false;
      if (salesInvoiceListData.bankAccountId === "") {
        delete salesInvoiceListData.bankAccountId;
      }
      salesInvoiceListData.isautoroundoffreduce =
        autoRoundOff === false &&
        salesInvoiceListData.isautoroundoffreduce !== "false"
          ? true
          : false;
      if (salesInvoiceListData.accountId === "") {
        delete salesInvoiceListData.accountId;
      }
      salesInvoiceListData.balanceAmount =
        salesInvoiceListData.balanceAmount === 0
          ? 0
          : salesInvoiceListData.balanceAmount;
      salesInvoiceListData.amountreceived =
        salesInvoiceListData.amountreceived !== "null"
          ? salesInvoiceListData.amountreceived
          : 0;
      salesInvoiceListData.autoroundoffamount =
        salesInvoiceListData.autoroundoffamount === "null"
          ? 0
          : salesInvoiceListData.autoroundoffamount;
      salesInvoiceListData.markasfullypaid =
        salesInvoiceListData.markasfullypaid !== "false" ? true : false;
      salesInvoiceListData.autoroundoff =
        salesInvoiceListData.autoroundoff !== "false" ? true : false;
      api
        .post("/org/createsalesinvoice", salesInvoiceListData)
        .then((res) => {
          toast.success("Sales Invoice created successfully ");
          dispatch(loadSalesInvoice(salesInvoiceList));
          // history.push("/sales-invoice");
          dispatch(loadPrefixSettingsList(salesPrefixList));
          setTimeout(() => {
            clearFields();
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
            errorMsg || "There is a an issue while adding the purchase"
          );
          return Promise.reject(error);
        });
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
      if (
        !isEmpty(partyModalData.billingAddressValue) &&
        salesPriceMandatory.length == 0 &&
        qtyMandatory.length == 0
      ) {
        console.log("no error");
      } else {
        setIsButtonDisabled(true);
        setTimeout(() => {
          setIsButtonDisabled(false);
        }, 3000);
        toast.error(
          `${
            isEmpty(partyModalData.billingAddressValue) &&
            salesPriceMandatory.length == 0 &&
            qtyMandatory.length == 0 &&
            itemSelectedRows.length > 0 &&
            itemSelectedRows[0].itemId !== ""
              ? "Billing to field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length == 0
              ? "Items need to selected for sales invoice"
              : isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length == 0
              ? "Billing to, Items need to selected for sales invoice"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId !== "" &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Sales Price, Qty field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Qty field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length == 0
              ? "Sales Price field is required"
              : isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Billing to, Qty field is required"
              : isEmpty(partyModalData.billingAddressValue) &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Billing, Sales price, Qty field is required"
              : ""
          }`
        );
      }
    }
  };

  //update Sales Invoice orders
  const updateSalesInvoiceApi = () => {
    if (
      simpleValidator.current.allValid() &&
      partyModalData.billingAddressValue &&
      salesPriceMandatory.length == 0 &&
      qtyMandatory.length == 0 &&
      itemSelectedRows.length > 0 &&
      itemSelectedRows[0].itemId
    ) {
      salesInvoiceUpdateListData.isautoroundoffadd =
        autoRoundOff === false &&
        salesInvoiceUpdateListData.isautoroundoffadd !== "false"
          ? true
          : false;
      salesInvoiceUpdateListData.isIGST =
        salesInvoiceUpdateListData.isIGST !== "false" ? true : false;
      salesInvoiceUpdateListData.isautoroundoffreduce =
        autoRoundOff === false &&
        salesInvoiceUpdateListData.isautoroundoffreduce !== "false"
          ? true
          : false;
      if (salesInvoiceUpdateListData.accountId === "") {
        delete salesInvoiceUpdateListData.accountId;
      }
      if (salesInvoiceUpdateListData.bankAccountId === "") {
        delete salesInvoiceUpdateListData.bankAccountId;
      }
      salesInvoiceUpdateListData.balanceAmount =
        salesInvoiceUpdateListData.balanceAmount === 0
          ? 0
          : salesInvoiceUpdateListData.balanceAmount;
      salesInvoiceUpdateListData.amountreceived =
        salesInvoiceUpdateListData.amountreceived !== "null"
          ? salesInvoiceUpdateListData.amountreceived
          : 0;
      salesInvoiceUpdateListData.autoroundoffamount =
        salesInvoiceUpdateListData.autoroundoffamount === "null"
          ? 0
          : salesInvoiceUpdateListData.autoroundoffamount;
      salesInvoiceUpdateListData.displayAfterTax =
        salesInvoiceUpdateListData.displayAfterTax !== "false" ? true : false;
      salesInvoiceUpdateListData.displayBeforeTax =
        salesInvoiceUpdateListData.displayBeforeTax !== "false" ? true : false;
      salesInvoiceUpdateListData.markasfullypaid =
        salesInvoiceUpdateListData.markasfullypaid !== "false" ? true : false;
      salesInvoiceUpdateListData.autoroundoff =
        salesInvoiceUpdateListData.autoroundoff !== "false" ? true : false;
      setIsButtonDisabled(true);
      setTimeout(() => {
        setIsButtonDisabled(false);
      }, 8000);
      api
        .put("/org/updatesalesinvoice", salesInvoiceUpdateListData)
        .then((res) => {
          toast.success("Sales invoice updated successfully");
          dispatch(loadSalesInvoice(salesInvoiceList));
          setTimeout(() => {
            history.push("/sales-invoice");
          }, 1500);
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
          return Promise.reject(error);
        });
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
      if (
        !isEmpty(partyModalData.billingAddressValue) &&
        salesPriceMandatory.length == 0 &&
        qtyMandatory.length == 0
      ) {
        console.log("no error");
      } else {
        setIsButtonDisabled(true);
        setTimeout(() => {
          setIsButtonDisabled(false);
        }, 3000);
        toast.error(
          `${
            isEmpty(partyModalData.billingAddressValue) &&
            salesPriceMandatory.length == 0 &&
            qtyMandatory.length == 0 &&
            itemSelectedRows.length > 0 &&
            itemSelectedRows[0].itemId !== ""
              ? "Billing to field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length == 0
              ? "Items need to selected for sales invoice"
              : isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length == 0
              ? "Billing to, Items need to selected for sales invoice"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId !== "" &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Sales Price, Qty field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Qty field is required"
              : !isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length == 0
              ? "Sales Price field is required"
              : isEmpty(partyModalData.billingAddressValue) &&
                itemSelectedRows.length > 0 &&
                salesPriceMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Billing to, Qty field is required"
              : isEmpty(partyModalData.billingAddressValue) &&
                salesPriceMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Billing, Sales price, Qty field is required"
              : ""
          }`
        );
      }
    }
  };

  //updated data
  useEffect(() => {
    if (updatedData) {
      const partyAddress =
        updatedData &&
        updatedData.partyAddress &&
        updatedData.partyAddress.length > 0
          ? updatedData.partyAddress[0]
          : "";
      setSalesUpdateId(updatedData ? updatedData._id : "");
      setPartyModalData({
        ...partyModalData,
        _id: updatedData ? updatedData.partyId : "",
        partyName: updatedData ? updatedData.partyName : "",
        mobile: updatedData ? updatedData.mobileNo : "",
        totalAddress: partyAddress
          ? partyAddress.address1 + ", " + partyAddress.city
          : "",
        billingAddress: partyAddress ? partyAddress.address1 : "",
        cityName: partyAddress ? partyAddress.city : "",
        state: partyAddress ? partyAddress.stateName : "",
        billingAddressValue: partyAddress ? partyAddress.address1 : "",
        billingCityName: partyAddress ? partyAddress.city : "",
        billingState: partyAddress ? partyAddress.state : "",
        vendorId: updatedData ? updatedData.partyId : "",
      });
      setBillingStateData(partyAddress.stateName);
      setBillingPincode(partyAddress.pincode);
      setPincode(partyAddress.pincode);
      const updatedPoNo =
        // updatedData && pageMode == "create"
        //   ? updatedData.quotationNo
        //   :
        updatedData ? updatedData.salesinvoiceNo : "";
      const updatedPoDate =
        updatedData && pageMode == "create"
          ? moment(updatedData.quotationDate).format("YYYY-MM-DD")
          : updatedData
          ? moment(updatedData.salesinvoiceDate).format("YYYY-MM-DD")
          : "";
      const updatedPoDateMode =
        updatedData && pageMode == "create"
          ? updatedData.quotationDate
          : updatedData
          ? updatedData.salesinvoiceDate
          : "";
      const updatedValidDate =
        updatedData && pageMode == "create"
          ? moment(updatedData.dueDate).format("YYYY-MM-DD")
          : updatedData
          ? moment(updatedData.dueDate).format("YYYY-MM-DD")
          : "";
      const updatedValidDateMode =
        updatedData && pageMode == "create"
          ? updatedData.dueDate
          : updatedData
          ? updatedData.dueDate
          : "";
      const dayDiff = moment(updatedValidDateMode).diff(
        updatedPoDateMode,
        "days"
      );
      const updatedPaymentTerms =
        updatedData && pageMode == "create"
          ? parseFloat(dayDiff + 1)
          : updatedData && updatedData.paymentTerms !== undefined
          ? parseInt(updatedData.paymentTerms)
          : 0;

      const updatedOrgInvoiceNo =
        updatedData && updatedData.orginvoiceNo ? updatedData.orginvoiceNo : "";
      setPoNo(updatedPoNo);
      setOrgInvoiceNo(updatedOrgInvoiceNo);
      setPoDate(updatedPoDate);
      setPaymentTerms(updatedPaymentTerms);
      if (updatedPaymentTerms >= 0) {
        setAddDueDate(true);
        const date = moment()
          .add(updatedPaymentTerms, "days")
          .format("YYYY-MM-DD");
        setValidDate(date);
      }
      if (updatedValidDate) {
        setValidDate(updatedValidDate);
      }
      // else if (updatedPaymentTerms >= 0) {
      //   const date = moment()
      //     .add(updatedPaymentTerms, "days")
      //     .format("YYYY-MM-DD");
      //   setValidDate(date);
      // }
      // else {
      //   setValidDate(validDateValue);
      // }
      setFullyPaid(updatedData.markasfullypaid);
      dispatch(loadSalesInvoiceRecordsMetaData());
      const updatedItemValues =
        updatedData && updatedData.items.length > 0
          ? updatedData.items.map((item) => {
              return {
                itemName: item.itemName,
                model: item.itemName,
                itemChecked: "",
                itemNameValue: "",
                hsnCode: item.hsn !== undefined ? item.hsnCode : "",
                quantityCount: item.qty ? Number(item.qty) : Number(item.qty), // Adjusted for each split item
                serialDetails:
                  item.serialDetails && item.serialDetails.length > 0
                    ? item.serialDetails
                    : [],
                serialId: item.serialIds ? item.serialIds : "",
                batchDetails: item.batchId
                  ? [item.batchId].map((data) => {
                      return {
                        _id: data,
                      };
                    })
                  : [],
                salesPrice:
                  item && item.priceofitem
                    ? parseFloat(item.priceofitem).toFixed(2)
                    : "",
                taxPercentageId: item.taxPercentageId,
                taxPercentageName: item.taxPercentageName,
                taxPercentageValue:
                  item.taxPercentageName !== undefined
                    ? item.taxPercentageName
                    : 0,
                taxPercentageNameValue:
                  item.taxPercentageName !== undefined
                    ? item.taxPercentageName
                    : 0,
                itemDescription: item.description,
                // serialDetails: item.serialDetails,
                taxValue: item.tax,
                discountPrice: item ? item.discount : "",
                discountPercentage: item.discountPercentage
                  ? parseFloat(item.discountPercentage)
                  : 0,
                // itemId: data.itemId,
                itemUpdateId: item._id,
                _id: item.itemId,
                itemId: item ? item.itemId : "",
                totalAmount:
                  item && item.amount ? parseFloat(item.amount).toFixed(2) : "",
                createdDate: item ? item.dateCreated : "",
                index: "",
                action: "",
              };
            })
          : [];

      setItemSelectedRows(updatedItemValues);
      if (updatedData.notes) {
        setNotesOpen(true);
      }
      setNotes(updatedData.notes);
      if (updatedData.termsandconditions) {
        setTermsOpen(true);
      }
      const bankDetails =
        updatedData && updatedData.bankAccountDetails !== undefined
          ? updatedData.bankAccountDetails
          : "";

      if (updatedData && updatedData.bankAccountId !== undefined) {
        setBankSelected(true);
      }
      setBankDetails({
        accountName:
          updatedData &&
          updatedData.bankAccountId !== undefined &&
          bankDetails.accountName !== undefined
            ? bankDetails.accountName
            : "",
        accountNumber:
          updatedData &&
          updatedData.bankAccountId !== undefined &&
          bankDetails.accountNumber !== undefined
            ? bankDetails.accountNumber
            : "",
        ifscCode:
          updatedData &&
          updatedData.bankAccountId !== undefined &&
          bankDetails.ifscCode !== undefined
            ? bankDetails.ifscCode
            : "",
        bankBranch:
          updatedData &&
          updatedData.bankAccountId !== undefined &&
          bankDetails.bankBranch !== undefined
            ? bankDetails.bankBranch
            : "",
        bankName:
          updatedData &&
          updatedData.bankAccountId !== undefined &&
          bankDetails.bankName !== undefined
            ? bankDetails.bankName
            : "",
        upiId:
          updatedData &&
          updatedData.bankAccountId !== undefined &&
          bankDetails.upiId !== undefined
            ? bankDetails.upiId
            : "",
        openingBalance:
          updatedData &&
          updatedData.bankAccountId !== undefined &&
          bankDetails.openingBalance !== undefined
            ? bankDetails.openingBalance
            : "",
        asOfDate:
          updatedData &&
          updatedData.bankAccountId !== undefined &&
          bankDetails.asOfDate !== undefined
            ? bankDetails.asOfDate
            : "",
        accountHolderName:
          updatedData &&
          updatedData.bankAccountId !== undefined &&
          bankDetails.accountHolderName !== undefined
            ? bankDetails.accountHolderName
            : "",
        label:
          updatedData &&
          updatedData.bankAccountId !== undefined &&
          bankDetails.accountNumber == "" &&
          !isEmpty(bankDetails.accountName) ? (
            <h1 className="text-[12px] text-[#4096ffba]">
              {bankDetails.accountName}
            </h1>
          ) : updatedData &&
            updatedData.bankAccountId &&
            !isEmpty(bankDetails.accountNumber) &&
            !isEmpty(bankDetails.accountName) ? (
            <>
              <h1 className="text-[12px]">{bankDetails.accountName}</h1>
              <p className="text-[12px] text-[#4096ffba] mt-[-4px]">
                {bankDetails.accountNumber}
              </p>
            </>
          ) : (
            ""
          ),
        value:
          updatedData && updatedData.bankAccountId !== undefined
            ? updatedData.bankAccountId
            : "",
      });

      setTermsConditions(updatedData.termsandconditions);
      const chargesValue =
        updatedData && updatedData.charges.length > 0
          ? updatedData.charges[0]
          : "";
      const chargeNameValue =
        updatedData && chargesValue ? chargesValue.chargeName : "";
      const chargeName = "No Tax Applicable";
      const amountReceived =
        updatedData.autoroundoff === true &&
        updatedData.amountreceived !== undefined
          ? Math.round(updatedData.amountreceived)
          : updatedData.amountreceived !== 0 &&
            updatedData.amountreceived !== undefined
          ? parseFloat(updatedData.amountreceived).toFixed(2)
          : 0;

      setAmountPaid(amountReceived);

      const accountUpdatedData =
        updatedData.accountDetails !== undefined &&
        updatedData.accountDetails !== null &&
        updatedData.accountDetails.length > 0
          ? updatedData.accountDetails[0]
          : "";

      const accountNumberValue =
        accountUpdatedData !== undefined && accountUpdatedData.accountNumber
          ? accountUpdatedData.accountNumber
          : "";
      const accountNameValue =
        accountUpdatedData !== undefined && accountUpdatedData.accountName
          ? accountUpdatedData.accountName
          : "";
      if (updatedData.accountDetails && updatedData.accountDetails.length > 0) {
        dispatch(
          loadPartyAccountList({
            organizationId: organizationId,
          })
        );
        setAccountDetails({
          label:
            accountNumberValue == "" && !isEmpty(accountNameValue) ? (
              <h1 className="text-[12px] text-[#4096ffba]">
                {accountNameValue}
              </h1>
            ) : !isEmpty(accountNumberValue) && !isEmpty(accountNameValue) ? (
              <>
                <h1 className="text-[12px]">{accountNameValue}</h1>
                <p className="text-[12px] text-[#4096ffba] mt-[-7px]">
                  {accountNumberValue}
                </p>
              </>
            ) : (
              ""
            ),
          value: accountUpdatedData._id,
        });
      }
      setAmountPaidList(
        updatedData.amountreceivedmode !== undefined
          ? {
              label:
                updatedData.amonutreceivedmodeName &&
                updatedData.amonutreceivedmodeName,
              value: updatedData.amountreceivedmode,
            }
          : ""
      );

      //total section data
      setTotalSectionData({
        ...totalSectionData,
        totalAmount: updatedData.totalAmount,
        autoRoundOffValue:
          updatedData.autoroundoffamount &&
          updatedData.autoroundoffamount !== undefined
            ? updatedData.autoroundoffamount
            : "",
        discountAmount: updatedData.discountAmount,
        discountPercent: updatedData.discountPercentage
          ? parseFloat(updatedData.discountPercentage).toFixed(2)
          : 0,
        chargesData: chargeNameValue,
        creditAmount: updatedData.creditAmount,
        additionalCharges:
          chargesValue && !isUndefined(chargesValue.chargeAmount)
            ? chargesValue.chargeAmount
            : "",
        chargeId:
          chargesValue && !isUndefined(chargesValue._id)
            ? chargesValue._id
            : "",
      });
      if (updatedData.discountAmount !== "") {
        setDiscountOpen(true);
      }
      if (chargesValue.chargeAmount !== undefined) {
        setAdditionalChargesOpen(true);
      }
      // setAutoRoundOffMethod(updatedData.type);
      setAutoRoundOffMethod(
        updatedData.isautoroundoffadd == true
          ? { label: "+ Add", value: "add" }
          : updatedData.isautoroundoffreduce &&
            updatedData.isautoroundoffreduce == true
          ? { label: "- Reduce", value: "reduce" }
          : { label: "+ Add", value: "add" }
      );
      setAutoRoundOff(updatedData.autoroundoff);
      setAdditionalOptions(chargeName);
      setFileList(
        updatedData.authorizedsignatur ? [updatedData.authorizedsignatur] : []
      );
      setUpdatePreviewImage(
        updatedData.authorizedsignatur ? updatedData.authorizedsignatur : ""
      );
      setDiscount(
        updatedData.displayBeforeTax === true
          ? { label: "Display Before Tax", value: "Display Before Tax" }
          : { label: "Display After Tax", value: "Display After Tax" }
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatedData]);

  const [isPrefixButtonDisabled, setIsPrefixButtonDisabled] = useState(false);
  //Prefix settings list
  const createPrefixSettings = () => {
    if (prefixSettings.prefix && prefixSettings.seqNo) {
      setIsPrefixButtonDisabled(true);
      setTimeout(() => {
        setIsPrefixButtonDisabled(false);
      }, 6000);
      const prefixList = {
        organizationId: organizationId,
        prefix: prefixSettings.prefix,
        sequenceNo: prefixSettings.seqNo,
        isType: "isSales",
        isEnable: invoiceShow == true ? true : false,
        createdBy: userId,
      };
      api
        .post("/org/addnewsequenceno", prefixList)
        .then((res) => {
          dispatch(loadPrefixSettingsList(salesPrefixList));
          toast.success("Prefix updated successfully");
          setSettingsFieldModal(false);
          const orgLastInvoiceNo =
            prefix_settings_list.lastprefixName +
            "" +
            prefix_settings_list.lastsequenceNo;
          setPoNo(
            !isEmpty(prefixSettings.seqNo)
              ? prefixSettings.prefix + "" + prefixSettings.seqNo
              : !isEmpty(updatedData) && updatedData !== undefined
              ? updatedData.salesinvoiceNo
              : orgLastInvoiceNo
          );
          setPrefixValidations(false);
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
    } else {
      setSettingsFieldModal(true);
      setPrefixValidations(true);
    }
  };

  //prefix setting value listed

  useEffect(() => {
    if (prefix_settings_list && prefix_settings_list.isEnable === true) {
      setPrefixSettings({
        ...prefixSettings,
        prefix: prefix_settings_list.lastprefixName,
        seqNo: prefix_settings_list.lastsequenceNo,
      });
      setInvoiceShow(true);
      const orgLastInvoiceNo =
        prefix_settings_list.lastprefixName +
        "" +
        prefix_settings_list.lastsequenceNo;
      setOrgInvoiceNo(orgLastInvoiceNo);
      const updatedPoNo =
        // updatedData && pageMode == "create"
        //   ? updatedData.quotationNo
        //   :
        updatedData !== undefined && updatedData.salesinvoiceNo
          ? updatedData.salesinvoiceNo
          : "";
      setPoNo(
        updatedData !== undefined && updatedData.salesinvoiceNo
          ? updatedPoNo
          : orgLastInvoiceNo
      );
    } else {
      setPrefixSettings({
        ...prefixSettings,
        prefix: "",
        seqNo: "",
      });
      setInvoiceShow(false);

      setOrgInvoiceNo("");
      const updatedPoNo =
        // updatedData && pageMode == "create"
        //   ? updatedData.quotationNo
        //   :
        updatedData !== undefined && updatedData.salesinvoiceNo
          ? updatedData.salesinvoiceNo
          : "";

      setPoNo(
        updatedData !== undefined && updatedData.salesinvoiceNo
          ? updatedPoNo
          : ""
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefix_settings_list]);

  useBeforeUnload({
    when: !isEmpty(totalSectionData),
    message: "Are you sure you want to leave?",
  });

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
          <title>
            {" "}
            {!isEmpty(updatedData) && pageMode === "Edit"
              ? "Update Sales Invoice"
              : "Create Sales Invoice"}{" "}
            | Mbook
          </title>
        </MetaTags>
      </div>
      <Row className="border-solid rounded-sm bg-[#ffffff]">
        <Col span={24} className="border border-b-1 border-t-0 border-x-0 pb-2">
          <div className="font-poppins flex justify-between pl-[20px] pr-[20px] mt-4">
            <div className="flex">
              <ArrowLeftOutlined
                onClick={() => setPageRouting(true)}
                className="font-bold text-[18px]"
              />
              <h1 className="font-label text-[18px] ml-2 mt-1 font-semibold">
                {!isEmpty(updatedData) && pageMode === "Edit"
                  ? "Update Sales Invoice"
                  : "Create Sales Invoice"}
              </h1>
            </div>
            <div className="flex">
              <Tooltip
                title="Introducing custom fields -> Now you can add custom party fields like Drug licence number, ID, etc.,"
                placement="bottom"
                rootClassName="text-[10px]"
              >
                <div
                  style={{
                    fontFamily: "Poppins",
                    fontSize: "13px",
                  }}
                  onClick={() => setSettingsFieldModal(true)}
                  className="border rounded-sm mr-3 pt-1.5 pb-1.5 pr-6 pl-6 cursor-pointer"
                >
                  <SettingOutlined /> Settings
                </div>
              </Tooltip>
              {!isEmpty(updatedData) &&
              pageMode === "Edit" &&
              updatedData._id ? (
                ""
              ) : (
                <div
                  style={{
                    fontFamily: "Poppins",
                    fontSize: "13px",
                    pointerEvents: isButtonDisabled ? "none" : "",
                    opacity: isButtonDisabled ? 2 : "",
                  }}
                  onClick={() => {
                    createSalesNewInvoiceApi();
                  }}
                  className="flex border rounded-sm hover:bg-[#efefef] ml-3 pl-8 pr-8 p-1 cursor-pointer"
                >
                  <SaveOutlined className="text-[14px] mr-1 mt-[1px]" />{" "}
                  <p className="mt-[2px]">Save & New</p>
                </div>
              )}

              <div
                style={{
                  fontFamily: "Poppins",
                  fontSize: "13px",
                  pointerEvents: isButtonDisabled ? "none" : "",
                  opacity: isButtonDisabled ? 2 : "",
                }}
                onClick={() => {
                  if (!isEmpty(updatedData) && pageMode == "Edit") {
                    updateSalesInvoiceApi();
                  } else {
                    createSalesInvoiceApi();
                  }
                }}
                className="border bg-[#1a276dd4] hover:bg-[#7163c1] text-[#ffffff] rounded-sm ml-3 pl-8 pr-8 p-1.5 cursor-pointer"
              >
                <SaveFilled className="text-[14px] mr-1" />{" "}
                {!isEmpty(updatedData) && pageMode == "Edit"
                  ? "Update"
                  : "Save"}
              </div>
            </div>
          </div>
        </Col>
        <div
          className={
            windowDimensions.height >= 700 && windowDimensions.height <= 767
              ? "sales-invoices-main-medium-device w-[100%]"
              : windowDimensions.height > 767 && windowDimensions.height <= 830
              ? "sales-invoices-main-large-device w-[100%]"
              : windowDimensions.height > 830 && windowDimensions.height < 900
              ? "sales-invoices-main-extra-large-device w-[100%]"
              : windowDimensions.height >= 900 && windowDimensions.height < 1000
              ? "sales-invoices-main-infinite-extra-large-main w-[100%]"
              : windowDimensions.height >= 1000 &&
                windowDimensions.height < 1100
              ? "sales-invoices-main-infinite-extra-extra-large-main w-[100%]"
              : windowDimensions.height >= 1100
              ? "sales-invoices-main-infinite-extra-extra-large-main-device w-[100%]"
              : "sales-invoices-main w-[100%]"
          }
        >
          <Col
            span={24}
            className="rounded-sm border border-b-1 border-l-1 border-t-0 border-r-1"
          >
            {/* File form section */}
            <Row className="border border-x-0 border-y-0">
              <Col
                md={15}
                xl={15}
                xxl={15}
                lg={15}
                sm={24}
                xs={24}
                className="border border-y-0 border-l-0 border-r-1"
              >
                <div className="w-[100%] flex justify-between border p-1.5 border-l-0 border-t-0 border-r-0 border-b-1">
                  <h1 className="ml-3 flex purchase-label text-[14px] font-medium">
                    Bill To <p className="text-[red] ml-1">*</p>
                  </h1>
                </div>
                <Row className="p-6">
                  {partyModal === true ? (
                    <Col
                      span={
                        !isEmpty(partyModalData._id) &&
                        !isEmpty(partyModalData.partyName)
                          ? 20
                          : 16
                      }
                      className="purchase-party-card"
                    >
                      <Row className="flex flex-col mb-1">
                        <Col span={24} className="flex justify-end pt-2 pr-2">
                          <CloseCircleOutlined
                            onClick={() => setPartyModal(false)}
                          />
                        </Col>
                        <Col span={24} className="pr-3 pl-3 pt-2 pb-2">
                          <AutoComplete className="mt-2 border border-none rounded-sm mb-2 w-[100%] mr-2">
                            <Input.Search
                              size="large"
                              placeholder="Search party by name or phone number"
                              value={search}
                              onChange={(e) => handleSearch(e)}
                            />
                          </AutoComplete>
                        </Col>
                        <Col span={24} className="">
                          <div>
                            <div className="purchase-label flex border p-2 border-b-1.5 border-x-0 border-t-0 justify-between">
                              <h1 className="ml-2 text-[14px]">
                                Customer Name
                              </h1>
                              <p className="mr-2 text-[14px]">Balance</p>
                            </div>
                            <div className="purchase-label bg-[#e9ecf1] flex border p-2 border-b-1.5 border-x-0 border-t-0 justify-between">
                              <h1 className="ml-2 font-semibold text-[14px]">
                                Cash Sale
                              </h1>
                              <p className="mr-2 font-semibold text-[14px]">
                                0.0
                              </p>
                            </div>
                            <div
                              className={
                                vendorRows.length > 3
                                  ? "purchase-party-scroll"
                                  : ""
                              }
                            >
                              {vendorRows.length > 0
                                ? vendorRows.map((data, index) => {
                                    const billingAddressData =
                                      data &&
                                      data.billingAddress &&
                                      data.billingAddress.length > 0
                                        ? data.billingAddress[0].address1
                                        : "";
                                    const billingAddressState =
                                      data &&
                                      data.billingAddress &&
                                      data.billingAddress.length > 0
                                        ? data.billingAddress[0].state
                                        : "";
                                    const billingAddressStateName =
                                      data &&
                                      data.billingAddress &&
                                      data.billingAddress.length > 0
                                        ? data.billingAddress[0].stateName
                                        : "";
                                    const billingAddressPincode =
                                      data &&
                                      data.billingAddress &&
                                      data.billingAddress.length > 0
                                        ? data.billingAddress[0].pincode
                                        : "";
                                    const billingAddressCity =
                                      data &&
                                      data.billingAddress &&
                                      data.billingAddress.length > 0
                                        ? data.billingAddress[0].city
                                        : "";

                                    const totalBillingAddress =
                                      !isEmpty(billingAddressData) &&
                                      billingAddressCity !== undefined &&
                                      billingAddressStateName !== undefined &&
                                      billingAddressPincode
                                        ? billingAddressData +
                                          ", " +
                                          billingAddressCity +
                                          ", " +
                                          billingAddressStateName +
                                          ", " +
                                          billingAddressPincode
                                        : !isEmpty(billingAddressData) &&
                                          billingAddressCity &&
                                          billingAddressStateName ===
                                            undefined &&
                                          !isEmpty(billingAddressPincode)
                                        ? billingAddressData +
                                          ", " +
                                          billingAddressCity +
                                          " ," +
                                          billingAddressPincode
                                        : !isEmpty(billingAddressData) &&
                                          !isEmpty(billingAddressPincode)
                                        ? billingAddressData +
                                          ", " +
                                          billingAddressPincode
                                        : "";
                                    // const creditPayload = {
                                    //   organizationId: organizationId,
                                    //   partyId: data._id,
                                    // };
                                    return (
                                      <div
                                        key={index}
                                        className="cursor-pointer"
                                        onClick={() => {
                                          setPartyModal(false);
                                          // dispatch(
                                          //   loadCreditNoteList(creditPayload)
                                          // );
                                          setPartyModalData({
                                            partyName: data.partyName
                                              ? data.partyName
                                              : "",
                                            mobile: data ? data.mobileNo : "",
                                            gstIn: data.gstIn ? data.gstIn : "",
                                            _id: data._id,
                                            billingCityName: billingAddressCity,
                                            billingAddressValue:
                                              billingAddressData,
                                            totalBillingAddress:
                                              totalBillingAddress,
                                            billingState: billingAddressState,
                                          });
                                          setBillingPincode(
                                            billingAddressPincode
                                          );
                                          setBillingStateData(
                                            billingAddressStateName
                                          );
                                        }}
                                      >
                                        {tableLoading ? (
                                          <Skeleton.Input
                                            style={{
                                              margin: "6px 3px",
                                              minWidth: "120%",
                                              height: "60px",
                                            }}
                                            className="border border-b-1.5 border-x-0 border-t-0"
                                            // className="tabs-skeleton"
                                            active={true}
                                            size={"large"}
                                          ></Skeleton.Input>
                                        ) : (
                                          <div className="purchase-label hover:bg-[#e9ecf1] flex border p-2 border-b-1.5 border-x-0 border-t-0 justify-between">
                                            <h1 className="ml-2 text-[14px]">
                                              {data.partyName}
                                            </h1>
                                            <p className="mr-2 flex text-[14px]">
                                              <p className="mr-2">
                                                {data.openingbalanceType ===
                                                "To Collect" ? (
                                                  <ArrowDownOutlined className="text-[green]" />
                                                ) : (
                                                  ""
                                                )}
                                              </p>{" "}
                                              {data.currentBalance &&
                                                parseFloat(
                                                  data.currentBalance
                                                ).toFixed(2)}
                                            </p>
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })
                                : ""}
                            </div>
                          </div>
                        </Col>
                        <Col span={24} className="p-3">
                          <div
                            onClick={() => {
                              setCreatePartyModal(true);
                              dispatch(loadSalesInvoiceRecordsMetaData());
                              setPartyModalData({
                                ...partyModalData,
                                partyId: "",
                                partyName: "",
                                mobile: "",
                                billingAddress: "",
                                cityName: "",
                                billingCityName: "",
                              });
                              setPincode("");
                              setStateData([]);
                            }}
                            style={{
                              fontFamily: "Poppins",
                              fontSize: "13px",
                            }}
                            className="text-center text-[#488dff] cursor-pointer border border-dashed border-1 border-blue-400 pt-2 pb-2 pl-10 pr-10"
                          >
                            <PlusOutlined /> Create Party
                          </div>
                        </Col>
                      </Row>
                    </Col>
                  ) : !isEmpty(partyModalData._id) &&
                    !isEmpty(partyModalData.partyName) ? (
                    <Row
                      className={
                        partyModal === true
                          ? "ml-[-6px] w-[100%] mb-4"
                          : "ml-[-6px] w-[100%] mb-2"
                      }
                    >
                      <Col span={24}>
                        <div className="relative w-[70%] sm:w-[100%] xs:w-[100%] md:w-[80%] border border-1 rounded-md pl-4 pr-4 pt-2 pb-2">
                          <h1 className="capitalize purchase-label text-[14px] font-semibold">
                            {!isEmpty(partyModalData.partyName) &&
                              partyModalData.partyName}
                          </h1>
                          <div
                            className="flex"
                            style={{
                              fontFamily: "Poppins",
                            }}
                          >
                            <p className="text-[12px] text-[gray] mr-1 font-medium">
                              Address:
                            </p>
                            <p className="text-[12px]">
                              {partyModalData &&
                              partyModalData.billingAddressValue &&
                              !isEmpty(partyModalData.billingAddressValue)
                                ? partyModalData.billingAddressValue
                                : ""}
                            </p>
                          </div>
                          <div
                            className="flex"
                            style={{
                              fontFamily: "Poppins",
                            }}
                          >
                            <p className="text-[12px] text-[gray] mr-1 font-medium">
                              City:
                            </p>
                            <p className="text-[12px]">
                              {partyModalData &&
                              partyModalData.billingCityName &&
                              !isEmpty(partyModalData.billingCityName)
                                ? partyModalData.billingCityName
                                : ""}
                            </p>
                          </div>
                          <div
                            className="flex"
                            style={{
                              fontFamily: "Poppins",
                            }}
                          >
                            <p className="text-[12px] text-[gray] mr-1 font-medium">
                              State:
                            </p>
                            <p className="text-[12px]">
                              {partyModalData &&
                              partyModalData.billingState &&
                              !isEmpty(billingStateData)
                                ? `${billingStateData} - ${billingPincode}`
                                : ""}
                            </p>
                          </div>
                          <div
                            className="flex"
                            style={{
                              fontFamily: "Poppins",
                            }}
                          >
                            <p className="text-[12px] text-[gray] mr-1 font-medium">
                              Mobile:
                            </p>
                            <p className="text-[12px]">
                              {partyModalData && partyModalData.mobile
                                ? partyModalData.mobile
                                : ""}
                            </p>
                            <div
                              style={{
                                position: "absolute",
                                top: "-5px",
                                right: "-8px",
                              }}
                            >
                              <CloseCircleOutlined
                                onClick={() => {
                                  setPartyModal(true);
                                  setPartyMode("Add");
                                  dispatch(loadParties(salesInvoiceList));
                                }}
                                className="cursor-pointer text-[16px] text-[red] "
                              />
                            </div>
                          </div>
                        </div>
                      </Col>
                    </Row>
                  ) : (
                    <div className="w-[50%]">
                      <div
                        onClick={() => {
                          setPartyModal(true);
                          setPartyMode("Add");
                          dispatch(loadParties(salesInvoiceList));
                        }}
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className="text-center text-[#488dff] cursor-pointer border border-dashed border-2 border-blue-400 p-6"
                      >
                        <PlusOutlined /> Add Party
                      </div>
                    </div>
                  )}
                </Row>
              </Col>

              <Col md={9} xl={9} xxl={9} lg={9} sm={24} xs={24}>
                <Row className="pl-3 pt-3">
                  <Col
                    md={10}
                    xl={10}
                    xxl={10}
                    lg={10}
                    sm={12}
                    xs={12}
                    className="pr-3"
                  >
                    <Typography className="input-label text-[10px]">
                      Sales Invoice No: <p className="text-[red] ml-1">*</p>
                    </Typography>
                    <Input
                      name="poNo"
                      value={poNo}
                      className="rounded-md border-none hover:bg-[#e9ecf1] focus:bg-[#e9ecf1] h-[27px] bg-[#e9ecf1]"
                      onChange={(e) => setPoNo(e.target.value)}
                      placeholder="Enter Invoice No"
                    />
                    <p className="text-[11px] text-[red]">
                      {simpleValidator.current.message(
                        "poNo",
                        poNo,
                        "required"
                      )}
                    </p>
                  </Col>
                  <Col
                    md={10}
                    xl={10}
                    xxl={10}
                    lg={10}
                    sm={12}
                    xs={12}
                    className="pr-3"
                  >
                    <Typography className="input-label text-[10px]">
                      Sales Invoice Date: <p className="text-[red] ml-1">*</p>
                    </Typography>
                    <DatePicker
                      toggleCalendarOnIconClick={true}
                      selected={poDate}
                      className="rounded-md w-[95%] pl-2 border-none h-[27px] hover:bg-[#e9ecf1] focus:bg-[#e9ecf1]  bg-[#e9ecf1]"
                      onChange={handlePoDateChange}
                      placeholderText="Select Date"
                    />
                    <p className="text-[11px] text-[red]">
                      {simpleValidator.current.message(
                        "poDate",
                        poDate,
                        "required"
                      )}
                    </p>
                  </Col>
                </Row>
                <Row className="pl-3 pt-3 pb-3 mb-4">
                  {/* {addDueDate === false && paymentTerms === "" ? ( */}
                  {addDueDate === false ? (
                    <Col span={24} className="pr-3">
                      <div
                        onClick={() => setAddDueDate(true)}
                        className="text-center text-[#488dff] font-label cursor-pointer border border-dashed border-1 border-blue-400 pt-2 pb-2 pl-10 pr-10"
                      >
                        <PlusOutlined /> Add Due Date
                      </div>
                    </Col>
                  ) : (
                    <Col span={20} className="pr-3">
                      <Row className="relative border border-dashed border-1.5 border-gray-400 p-2">
                        <Col
                          md={12}
                          xl={12}
                          xxl={12}
                          lg={12}
                          sm={12}
                          xs={12}
                          className="pr-3"
                        >
                          <Typography className="input-label text-[10px]">
                            Payment Terms
                          </Typography>
                          <Input
                            type="number"
                            name="paymentTerms"
                            value={paymentTerms}
                            className="mt-1 rounded-md border-none hover:bg-[#e9ecf1] focus:bg-[#e9ecf1] h-[30px] bg-[#e9ecf1]"
                            onChange={(e) => {
                              setPaymentTerms(e.target.value);
                              if (e.target.value > 0) {
                                const date = moment()
                                  .add(e.target.value, "days")
                                  .format("YYYY-MM-DD");
                                setValidDate(date);
                              } else {
                                setValidDate(validDateValue);
                              }
                            }}
                            addonAfter={"Days"}
                          />
                        </Col>
                        <Col
                          md={12}
                          xl={12}
                          xxl={12}
                          lg={12}
                          sm={12}
                          xs={12}
                          className="pr-3"
                        >
                          <Typography className="input-label text-[10px]">
                            Due Date:
                          </Typography>
                          <DatePicker
                            toggleCalendarOnIconClick={true}
                            selected={validDate}
                            onChange={handleValidDateChange}
                            placeholder="Select Days"
                            className="rounded-md w-[90%] mt-2 pl-2 border-none hover:bg-[#e9ecf1] focus:bg-[#e9ecf1] h-[27px] bg-[#e9ecf1]"
                            popupAlign="left"
                          />
                        </Col>
                        <div
                          onClick={() => setAddDueDate(false)}
                          className="absolute top-[-.30rem] right-[-10px]"
                        >
                          <CloseCircleFilled className="text-[18px] text-[gray]" />
                        </div>
                      </Row>
                    </Col>
                  )}
                </Row>
              </Col>
            </Row>

            {/* Item table section */}
            <Row className="border border-x-0 border-y-0">
              <Col span={24} className="pr-2 add-create-item-table">
                <table className="table-purchase-serial table-responsive">
                  <thead>
                    <tr>
                      <th className="w-[3%] table-head uppercase text-[12px] font-medium">
                        No
                      </th>
                      <th className="w-[44%] table-head uppercase text-[12px] font-medium">
                        Items/ Services
                      </th>
                      <th className="w-[7%] table-head uppercase text-[12px] font-medium">
                        HSN/ SAC
                      </th>

                      <th className="w-[8%] table-head uppercase text-[12px] font-medium">
                        Qty
                      </th>

                      <th className="w-[10%] table-head uppercase text-[12px] font-medium">
                        Price/Item (₹)
                      </th>

                      <th className="w-[8%] table-head uppercase text-[12px] font-medium">
                        Discount
                      </th>
                      <th className="w-[9%] table-head uppercase text-[12px] font-medium">
                        Tax
                      </th>
                      <th className="w-[9%] table-head uppercase text-[12px] font-medium">
                        Amount (₹)
                      </th>
                      <th className="w-[3%] table-head uppercase text-[12px] font-medium">
                        <div
                          className="cursor-pointer"
                          onClick={() => addItemsNew()}
                        >
                          <PlusCircleFilled className="text-[25px] text-[#2196f3]" />
                        </div>
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {itemSelectedRows &&
                    itemSelectedRows.length > 0 &&
                    !isEmpty(itemSelectedRows[0].itemId) ? (
                      itemSelectedRows.map((data, index) => {
                        const taxFinalValue = data.quantityCount
                          ? parseFloat(data.taxValue).toFixed(2)
                          : parseFloat(data.taxValue).toFixed(2);
                        const serialNoSelected =
                          updatedData !== undefined &&
                          data.serialDetails &&
                          data.serialDetails.length > 0
                            ? data.serialDetails
                                // .filter((data) => data.isChecked === true)
                                .map((data) => data.serialNo)
                                .join(", ")
                            : data.serialDetails &&
                              data.serialDetails.length > 0
                            ? data.serialDetails
                                .filter((data) => data.isChecked === true)
                                .map((data) => data.serialNo)
                                .join(", ")
                            : "";
                        return (
                          <tr
                            key={index}
                            className="table-purchase-orders-row p-2"
                          >
                            <td className="table-data font-medium text-center">
                              {index + 1}
                            </td>
                            <td
                              style={{
                                fontFamily: "Poppins",
                              }}
                              className="table-data text-[14px] font-semibold font-medium text-start"
                            >
                              {data.itemName}
                              {data.serialDetails &&
                              data.serialDetails.length > 0 ? (
                                <p className="font-label text-[11px] flex flex-col font-medium">
                                  Serial No:{" "}
                                  <p className="text-[11px] font-medium">
                                    {serialNoSelected}
                                  </p>
                                </p>
                              ) : (
                                ""
                              )}
                              <Input.TextArea
                                name="itemDescription"
                                value={data.itemDescription}
                                className="p-2 mt-[3px] bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                placeholder="Enter Description (optional)"
                                onChange={(e) =>
                                  itemSelectedChange(
                                    e,
                                    "itemDescription",
                                    index
                                  )
                                }
                                style={{
                                  height: "50px",
                                }}
                              />
                            </td>
                            <td className="table-data font-medium text-start">
                              {data.hsnCode !== undefined ? data.hsnCode : ""}
                            </td>
                            {salesData.quantity === true ? (
                              <td className="table-data font-medium text-start">
                                <Input
                                  name="quantityCount"
                                  value={data.quantityCount}
                                  className="p-2 h-[35px] purchase-orders-inputs text-end bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                  placeholder="Enter Qty (optional)"
                                  // onChange={(e) =>
                                  //   itemSelectedChange(
                                  //     e,
                                  //     "quantityCount",
                                  //     index
                                  //   )
                                  // }
                                   onChange={(e) => {
                                    const inputValue = e.target.value;
                                    const isValid = /^\d*$/.test(inputValue);

                                    if (isValid) {
                                      itemSelectedChange(
                                        e,
                                        "quantityCount",
                                        index
                                      );
                                    }
                                  }}
                                  disabled={
                                    data.serialDetails.length > 0 ? true : false
                                  }
                                  style={{
                                    textAlign: "end",
                                  }}
                                  suffix={"PCS"}
                                />{" "}
                                {/* PCS */}
                              </td>
                            ) : (
                              ""
                            )}
                            <td className="table-data font-medium text-center">
                              <Input
                                name="salesPrice"
                                value={data.salesPrice}
                                prefix={"₹"}
                                className="p-2 h-[35px] purchase-orders-inputs text-end bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                placeholder="Enter price"
                                onChange={(e) =>
                                  itemSelectedChange(e, "salesPrice", index)
                                }
                                style={{
                                  textAlign: "right",
                                }}
                              />
                            </td>
                            <td className="table-data font-medium">
                              <Input
                                name="discountPercentage"
                                suffix={"%"}
                                value={data.discountPercentage}
                                className="p-2 mb-1 h-[30px] bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                placeholder="%"
                                onChange={(e) =>
                                  itemSelectedChange(
                                    e,
                                    "discountPercentage",
                                    index
                                  )
                                }
                                disabled={
                                  totalSectionData.discountPercent &&
                                  totalSectionData.discountPercent !== "0.00" &&
                                  discount &&
                                  discount.value === "Display Before Tax"
                                    ? true
                                    : false
                                }
                              />

                              <Input
                                name="discountPrice"
                                value={data.discountPrice}
                                className="p-2 h-[30px] purchase-orders-inputs bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                placeholder="price"
                                prefix={"₹"}
                                disabled={
                                  totalSectionData.discountAmount &&
                                  totalSectionData.discountAmount !== "0.00" &&
                                  discount &&
                                  discount.value === "Display Before Tax"
                                    ? true
                                    : false
                                }
                                onChange={(e) =>
                                  itemSelectedChange(e, "discountPrice", index)
                                }
                              />
                            </td>
                            <td className="table-data font-medium">
                              <Select
                                allowClear
                                name="taxPercentageId"
                                value={data.taxPercentageId}
                                options={
                                  recordsMetaData
                                    ? recordsMetaData.gstPercentageOptions
                                    : []
                                }
                                onChange={(e) =>
                                  itemSelectedChange(
                                    e,
                                    "taxPercentageId",
                                    index
                                  )
                                }
                                className="h-[40px] w-[90%] border-none hover:bg-[#e9ecf1]"
                                placeholder="% 0"
                              />
                              {/* <p className="text-center font-label text-[13px]">
                                {data.taxPercentageName
                                  ? data.taxPercentageName
                                  : ""}
                              </p> */}
                              <p className="text-center mt-1">
                                {data.taxValue ? `(₹ ${taxFinalValue})` : "₹ 0"}
                              </p>
                            </td>
                            <td className="table-data font-medium text-center">
                              <Input
                                name="totalAmount"
                                value={data.totalAmount}
                                className="p-2 h-[35px] purchase-orders-inputs bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                placeholder="Enter price"
                                prefix={"₹"}
                                onChange={(e) =>
                                  itemSelectedChange(e, "totalAmount", index)
                                }
                              />
                            </td>
                            <td className="table-data font-medium text-center">
                              <DeleteOutlined
                                onClick={() => removeItemsData(index)}
                                type="primary"
                                className="ml-3 border rounded-md p-2 text-[red] cursor-pointer"
                                size={"large"}
                              />
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr key={0}>
                        <td colSpan={11} className="text-center">
                          {/* No Data Found */}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </Col>
              <Col span={24} className="mt-2 p-2">
                <Row>
                  <Col span={18}>
                    <div
                      onClick={() => {
                        setItemModal(true);
                        setScanQrModal(false);
                        dispatch(loadItems(salesInvoiceList));
                      }}
                      className="text-center purchase-label text-[15px] text-[#488dff] cursor-pointer border border-dashed border-1 border-blue-400 pt-3 pb-3 pl-10 pr-10"
                    >
                      <PlusOutlined /> Add Item
                    </div>
                  </Col>
                  <Col span={6} className="pl-4">
                    <div
                      onClick={() => {
                        setItemModal(true);
                        setScanQrModal(true);
                      }}
                      className="cursor-pointer flex border border-1 pt-1 pb-1 pl-5 pr-5"
                    >
                      <PiBarcodeBold size={40} className="mr-2" />
                      <h1 className="purchase-label text-[16px] mt-2 font-medium">
                        Scan Barcode
                      </h1>
                    </div>
                  </Col>
                </Row>
              </Col>
            </Row>

            {/* Total section */}
            <Row className="bg-gray-50 p-2 border border-x-0 pl-5 pr-5 mt-3">
              <Col
                md={14}
                lg={14}
                xl={14}
                xxl={14}
                sm={24}
                xs={24}
                className={
                  media == "sm" || media == "xs"
                    ? "flex justify-center w-[100%] border border-b-1 border-t-0 border-x-0 pb-2"
                    : "flex justify-end"
                }
              >
                <div className="flex">
                  <h1
                    className={
                      media == "sm" || media == "xs"
                        ? "text-[14px] pr-2 purchase-label font-semibold"
                        : "text-[14px] pr-2 text-end purchase-label font-semibold"
                    }
                  >
                    SUB-Total
                  </h1>
                  {media === "sm" || media === "xs" ? (
                    ""
                  ) : (
                    <Divider
                      type={"vertical"}
                      className="total-purchase-orders-divider"
                    />
                  )}
                </div>
              </Col>
              <Col md={3} lg={3} xl={3} xxl={3} sm={24} xs={24}>
                <div
                  className={
                    media == "sm" || media == "xs"
                      ? "flex justify-center w-[100%] border border-b-1 border-t-0 border-x-0 pt-2 pb-2"
                      : "flex"
                  }
                >
                  <div className="flex">
                    <p className="text-[14px] pr-2 font-semibold">₹</p>
                    <h1 className="text-[14px] pr-2 text-end purchase-label font-semibold">
                      {itemSelectedRows && itemSelectedRows.length > 0
                        ? totals.discountPrice &&
                          totals.discountPrice.toFixed(2)
                        : 0}
                    </h1>
                  </div>
                  {media === "sm" || media === "xs" ? (
                    ""
                  ) : (
                    <Divider
                      type={"vertical"}
                      className="total-purchase-orders-divider"
                    />
                  )}
                </div>
              </Col>
              <Col md={3} lg={3} xl={3} xxl={3} sm={24} xs={24}>
                <div
                  className={
                    media == "sm" || media == "xs"
                      ? "flex justify-center w-[100%] border border-b-1 border-t-0 border-x-0 pt-2 pb-2"
                      : "flex"
                  }
                >
                  <div className="flex">
                    <p className="text-[14px] pr-2 font-semibold">₹</p>
                    <h1 className="text-[14px] pr-2 purchase-label font-semibold">
                      {itemSelectedRows &&
                      itemSelectedRows.length > 0 &&
                      totals.taxValue
                        ? totals.taxValue && totals.taxValue.toFixed(2)
                        : 0}
                    </h1>
                  </div>
                  {media === "sm" || media === "xs" ? (
                    ""
                  ) : (
                    <Divider
                      type={"vertical"}
                      className="total-purchase-orders-divider"
                    />
                  )}
                </div>
              </Col>
              <Col md={4} lg={4} xl={4} xxl={4} sm={24} xs={24}>
                <div
                  className={
                    media == "sm" || media == "xs"
                      ? "flex justify-center pt-2"
                      : "flex"
                  }
                >
                  <p className="text-[14px] pr-2 font-semibold">₹</p>
                  <h1 className="text-[14px] pr-2 purchase-label font-semibold">
                    {itemSelectedRows &&
                    itemSelectedRows.length > 0 &&
                    totals.totalAmount
                      ? totals.totalAmount && totals.totalAmount.toFixed(2)
                      : 0}
                  </h1>
                </div>
              </Col>
            </Row>

            {/* Add notes, total section */}
            <Row className="border border-x-0 border-t-0 border-b-1">
              <Col
                span={12}
                className="border border-r-1 border-l-0 border-y-0"
              >
                <div className="p-6 border border-x-0 border-b-1 border-t-0">
                  {notesOpen === true ? (
                    <div className="mt-3">
                      <Typography className="input-label mb-1 flex justify-between">
                        Notes
                        <CloseCircleOutlined
                          onClick={() => setNotesOpen(false)}
                        />
                      </Typography>
                      <Input.TextArea
                        name="notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Enter your notes"
                        className="p-2 h-[35px] bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                      />
                    </div>
                  ) : (
                    <div
                      onClick={() => setNotesOpen(true)}
                      className="mb-3 text-[#488dff] text-[14px] purchase-label cursor-pointer"
                    >
                      <PlusOutlined /> Add Notes
                    </div>
                  )}
                  {termsOpen === true ? (
                    <div className="mt-3">
                      <Typography className="input-label mb-1 flex justify-between">
                        Terms and Conditions{" "}
                        <CloseCircleOutlined
                          onClick={() => setTermsOpen(false)}
                        />
                      </Typography>
                      <Input.TextArea
                        name="termsConditions"
                        value={termsConditions}
                        onChange={(e) => setTermsConditions(e.target.value)}
                        placeholder="Enter your terms & conditions"
                        className="p-3 h-[35px] bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                      />
                    </div>
                  ) : (
                    <div
                      onClick={() => setTermsOpen(true)}
                      className="mt-3 text-[#488dff] text-[14px] purchase-label cursor-pointer"
                    >
                      <PlusOutlined /> Add Terms and Conditions
                    </div>
                  )}
                </div>
                <div className="p-5">
                  {bankDetails.value !== "" && bankSelected === true ? (
                    <div className="mt-1">
                      <div>
                        <h1 className="font-label font-semibold">
                          Bank Details
                        </h1>
                      </div>
                      <div className="flex w-[100%] mt-1">
                        <h1 className="text-[13px] font-label text-gray-450">
                          Account Number:
                        </h1>
                        <p className="font-label ml-3 font-semibold text-[13px]">
                          {bankDetails.accountNumber !== ""
                            ? bankDetails.accountNumber
                            : ""}
                        </p>
                      </div>
                      <div className="flex w-[100%] mt-1">
                        <h1 className="text-[13px] font-label text-gray-450">
                          IFSC Code:
                        </h1>
                        <p className="font-label ml-3 font-semibold text-[13px]">
                          {bankDetails.ifscCode !== ""
                            ? bankDetails.ifscCode
                            : ""}
                        </p>
                      </div>
                      <div className="flex w-[100%] mt-1">
                        <h1 className="text-[13px] font-label text-gray-450">
                          Bank & Branch Name:
                        </h1>
                        <p className="font-label ml-3 font-semibold text-[13px]">
                          {bankDetails.bankBranch !== "" &&
                          bankDetails.bankName !== ""
                            ? bankDetails.bankName +
                              " & " +
                              bankDetails.bankBranch
                            : ""}
                        </p>
                      </div>
                      <div className="flex w-[100%] mt-1">
                        <h1 className="text-[13px] font-label text-gray-450">
                          Account Holder's Name:
                        </h1>
                        <p className="font-label ml-3 font-semibold text-[13px]">
                          {bankDetails.accountHolderName !== ""
                            ? bankDetails.accountHolderName
                            : ""}
                        </p>
                      </div>
                      <div className="mt-2 flex justify-between">
                        <div className="" onClick={() => setBankOpen(true)}>
                          <p className="font-label font-semibold text-[#488dff] text-[13px] cursor-pointer">
                            Change Account
                          </p>
                        </div>
                        <div
                          onClick={() => {
                            setBankDetails({
                              accountName: "",
                              openingBalance: "",
                              asOfDate: "",
                              accountNumber: "",
                              bankName: "",
                              bankBranch: "",
                              ifscCode: "",
                              accountHolderName: "",
                              upiId: "",
                              label: "",
                              value: "",
                            });
                            setBankOpen(false);
                          }}
                        >
                          <p className="font-label text-[#e74c3c] font-semibold text-[13px] cursor-pointer">
                            Remove Account
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => {
                        setBankOpen(true);
                        dispatch(
                          loadPartyAccountList({
                            organizationId: organizationId,
                          })
                        );
                      }}
                      className="mt-3 text-[#488dff] text-[14px] purchase-label cursor-pointer"
                    >
                      <PlusOutlined /> Add Bank Account
                    </div>
                  )}
                </div>
              </Col>
              <Col
                span={12}
                className="border border-r-1 border-l-0 border-y-0"
              >
                {/* Total , after gst section */}
                {discount && discount.value === "Display Before Tax" ? (
                  <div className="p-6 border border-x-0 border-b-1 border-t-0">
                    {discountOpen === true ? (
                      <div className="w-[100%] flex mt-4">
                        <Select
                          allowClear
                          value={discount}
                          onChange={(e, options) => {
                            setDiscount({
                              label: options.label,
                              value: e,
                            });
                            // const updatedRows = calculateRows(0, 0);
                            // setItemSelectedRows(updatedRows);
                          }}
                          style={{
                            width: "50%",
                            height: 35,
                          }}
                          defaultValue={"Display After Tax"}
                          options={[
                            {
                              value: "Display Before Tax",
                              label: "Display Before Tax",
                            },
                            {
                              value: "Display After Tax",
                              label: "Display After Tax",
                            },
                          ]}
                        />
                        <Tooltip
                          title="Invoice discount will be split among items in the ratio of taxable amount"
                          placement="top"
                        >
                          <InfoCircleOutlined className="ml-3 16px mr-3" />
                        </Tooltip>
                        <Input
                          name="discountPercent"
                          value={totalSectionData.discountPercent}
                          onChange={(e) => handleSalesChange(e)}
                          type="text"
                          prefix={"% "}
                          disabled={
                            (totalSectionData.discountPercent &&
                              totalSectionData.discountPercent !== "0.00") ||
                            discountAmountMandatory.length === 0
                              ? false
                              : true
                          }
                          placeholder="0"
                          className=" w-[40%] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1] bg-[#e9ecf1] mr-2 h-[25px]"
                        />
                        <p className="pr-2 pl-2 text-[16px] pt-2">{" / "}</p>
                        <Input
                          name="discountAmount"
                          value={totalSectionData.discountAmount}
                          onChange={(e) => handleSalesChange(e)}
                          type="text"
                          prefix={"₹ "}
                          disabled={
                            (totalSectionData.discountAmount &&
                              totalSectionData.discountAmount !== "0.00") ||
                            discountAmountMandatory.length === 0
                              ? false
                              : true
                          }
                          placeholder="0"
                          className="w-[40%] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1] bg-[#e9ecf1] mr-2 h-[25px]"
                        />
                        <CloseCircleOutlined
                          className="w-[15%] pl-5"
                          onClick={() => {
                            setTotalSectionData({
                              ...totalSectionData,
                              discountAmount: "",
                              discountPercent: "",
                            });

                            const updatedRows = calculateRows(0, 0);
                            setItemSelectedRows(updatedRows);

                            setDiscountOpen(false);
                          }}
                        />
                      </div>
                    ) : (
                      <div className="flex justify-between mb-3 text-[#488dff] cursor-pointer">
                        <div
                          className="purchase-label text-[13px]"
                          onClick={() => setDiscountOpen(true)}
                        >
                          <PlusOutlined /> Add Discount
                        </div>
                        <div>-₹.{" 0 "}</div>
                      </div>
                    )}
                    {additionalChargesOpen === true ? (
                      <div className="w-[100%] flex mt-3">
                        <Input
                          name="chargesData"
                          value={totalSectionData.chargesData}
                          placeholder="Enter charge(eg: transport charge)"
                          onChange={(e) => handleSalesChange(e)}
                          className="w-[70%] pr-2 h-[40px] bg-[#e9ecf1] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                        />
                        <Input
                          name="additionalCharges"
                          value={totalSectionData.additionalCharges}
                          onChange={(e) => handleSalesChange(e)}
                          addonAfter={
                            <Select
                              allowClear
                              value={additionalOptions}
                              onChange={(e) => setAdditionalOptions(e)}
                              style={{
                                width: "150px",
                                height: 25,
                              }}
                              defaultValue={"No Tax Applicable"}
                              options={[
                                {
                                  value: "No Tax Applicable",
                                  label: "No Tax Applicable",
                                },
                              ]}
                            />
                          }
                          type="text"
                          prefix={"₹ "}
                          placeholder="0"
                          className="w-[80%] pr-3 h-[25px]"
                        />
                        <CloseCircleOutlined
                          className="w-[10%] pl-3"
                          onClick={() => setAdditionalChargesOpen(false)}
                        />
                      </div>
                    ) : (
                      <div
                        onClick={() => setAdditionalChargesOpen(true)}
                        className="flex justify-between mb-4 text-[#488dff] cursor-pointer"
                      >
                        <div className="purchase-label text-[13px]">
                          <PlusOutlined /> Add Additional Charges
                        </div>
                        <div>
                          <h1>
                            ₹.
                            {totalSectionData.additionalCharges
                              ? totalSectionData.additionalCharges.toLocaleString(
                                  "en-IN"
                                )
                              : 0}
                          </h1>
                        </div>
                      </div>
                    )}
                    {itemSelectedRows &&
                    itemSelectedRows.length > 0 &&
                    stateId !== partyModalData.billingState ? (
                      <>
                        <div className="mt-4 mb-1 cursor-pointer">
                          {commonTaxes && commonTaxes.length > 0
                            ? commonTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual = percentageValue;
                                const tavValueFinal = parseFloat(data.totalSum);
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      IGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div className="mb-3 cursor-pointer">
                          {uniqueTaxes && uniqueTaxes.length > 0
                            ? uniqueTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual = percentageValue;
                                const tavValueFinal = parseFloat(data.totalSum);
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      IGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>{" "}
                      </>
                    ) : itemSelectedRows &&
                      itemSelectedRows.length > 0 &&
                      !isEmpty(itemSelectedRows[0].itemName) ? (
                      <>
                        <div className="mt-4 mb-1 cursor-pointer">
                          {commonTaxes && commonTaxes.length > 0
                            ? commonTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;
                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      SGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div className="mb-3 cursor-pointer">
                          {uniqueTaxes && uniqueTaxes.length > 0
                            ? uniqueTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;
                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      SGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div className="mt-4 mb-1 cursor-pointer">
                          {commonTaxes && commonTaxes.length > 0
                            ? commonTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;
                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      CGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div className="mb-3 cursor-pointer">
                          {uniqueTaxes && uniqueTaxes.length > 0
                            ? uniqueTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;

                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;

                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      CGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                      </>
                    ) : (
                      ""
                    )}
                    {/* <div className="mt-4 flex justify-between mb-3 cursor-pointer">
                      <h1 className="text-[14px] purchase-label">
                        Taxable Amount
                      </h1>
                      <p className="text-[14px] font-semibold">
                        ₹{" "}
                        {totals && totals.taxValue
                          ? parseFloat(totals.taxValue).toFixed(2)
                          : 0}
                      </p>
                    </div> */}

                    <div
                      style={{
                        pointerEvents: "none",
                        opacity: 1,
                      }}
                      className="mt-2 purchase-label mb-3 cursor-pointer"
                    >
                      <div
                        style={{
                          pointerEvents: "none",
                          opacity: 1,
                        }}
                        className="w-[100%] flex justify-between"
                      >
                        <Checkbox
                          type="checkbox"
                          name="applyTcs"
                          height={14}
                          width={14}
                          value={applyTcs}
                          onChange={(e) => setApplyTcs(e.target.checked)}
                          className="w-[50%] text-[#084d7b]"
                        >
                          <p className={applyTcs === true ? "mt-2" : ""}>
                            Apply TCS{" "}
                          </p>
                        </Checkbox>
                        {applyTcs === true ? (
                          <Select
                            allowClear
                            style={{
                              width: "50%",
                              height: 40,
                            }}
                            value={tcsList}
                            onChange={(e) => setTcsList(e)}
                            placeholder="Select Tcs Rate"
                            dropdownRender={(menu) => (
                              <>
                                {menu}
                                <Divider
                                  style={{
                                    margin: "8px 0",
                                  }}
                                />
                                <Space
                                  style={{
                                    display: "flex",
                                    justifyContent: "center",
                                  }}
                                >
                                  <Button
                                    type="text"
                                    icon={<PlusOutlined />}
                                    onClick={addItem}
                                  >
                                    Add item
                                  </Button>
                                </Space>
                              </>
                            )}
                            options={[]}
                          />
                        ) : (
                          ""
                        )}
                      </div>
                      {applyTcs === true ? (
                        <div className="w-[100%] flex justify-end">
                          <Radio.Group
                            value={tcsAmount}
                            onChange={(e) => setTcsAmount(e.target.value)}
                            className="flex mt-4 ml-3 mr-3"
                          >
                            <Radio value={"Total Amount"}>Total Amount</Radio>
                            <Radio value={"Taxable Amount"}>
                              Taxable Amount
                            </Radio>
                          </Radio.Group>
                        </div>
                      ) : (
                        ""
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-6 border border-x-0 border-b-1 border-t-0">
                    {additionalChargesOpen === true ? (
                      <div className="w-[100%] flex mt-3">
                        <Input
                          name="chargesData"
                          value={totalSectionData.chargesData}
                          placeholder="Enter charge(eg: transport charge)"
                          onChange={(e) => handleSalesChange(e)}
                          className="w-[70%] pr-2 h-[40px] bg-[#e9ecf1] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                        />
                        <Input
                          name="additionalCharges"
                          value={totalSectionData.additionalCharges}
                          onChange={(e) => handleSalesChange(e)}
                          addonAfter={
                            <Select
                              allowClear
                              value={additionalOptions}
                              onChange={(e) => setAdditionalOptions(e)}
                              style={{
                                width: "130px",
                                height: 25,
                              }}
                              defaultValue={"No Tax Applicable"}
                              options={[
                                {
                                  value: "No Tax Applicable",
                                  label: "No Tax Applicable",
                                },
                              ]}
                            />
                          }
                          type="text"
                          prefix={"₹ "}
                          placeholder="0"
                          className="w-[80%] pr-3 h-[25px]"
                        />
                        <CloseCircleOutlined
                          className="w-[10%] pl-3"
                          onClick={() => setAdditionalChargesOpen(false)}
                        />
                      </div>
                    ) : (
                      <div
                        onClick={() => setAdditionalChargesOpen(true)}
                        className="flex justify-between mb-4 text-[#488dff] cursor-pointer"
                      >
                        <div className="purchase-label text-[13px]">
                          <PlusOutlined /> Add Additional Charges
                        </div>
                        <div>
                          <h1>
                            ₹.
                            {totalSectionData.additionalCharges
                              ? totalSectionData.additionalCharges.toLocaleString(
                                  "en-IN"
                                )
                              : 0}
                          </h1>
                        </div>
                      </div>
                    )}
                    {/* <div className="mt-4 flex justify-between mb-3 cursor-pointer">
                      <h1 className="text-[14px] purchase-label">
                        Taxable Amount
                      </h1>
                      <p className="text-[14px] font-semibold">
                        ₹{" "}
                        {totals && totals.taxValue
                          ? parseFloat(totals.taxValue).toFixed(2)
                          : 0}
                      </p>
                    </div> */}
                    {itemSelectedRows &&
                    itemSelectedRows.length > 0 &&
                    stateId !== partyModalData.billingState ? (
                      <>
                        <div className="mt-4 mb-1 cursor-pointer">
                          {commonTaxes && commonTaxes.length > 0
                            ? commonTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual = percentageValue;
                                const tavValueFinal = parseFloat(data.totalSum);
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      IGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div className="mb-3 cursor-pointer">
                          {uniqueTaxes && uniqueTaxes.length > 0
                            ? uniqueTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual = percentageValue;
                                const tavValueFinal = parseFloat(data.totalSum);
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      IGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>{" "}
                      </>
                    ) : itemSelectedRows &&
                      itemSelectedRows.length > 0 &&
                      !isEmpty(itemSelectedRows[0].itemName) ? (
                      <>
                        <div className="mt-4 mb-1 cursor-pointer">
                          {commonTaxes && commonTaxes.length > 0
                            ? commonTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;
                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      SGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div className="mb-3 cursor-pointer">
                          {uniqueTaxes && uniqueTaxes.length > 0
                            ? uniqueTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;
                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      SGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div className="mt-4 mb-1 cursor-pointer">
                          {commonTaxes && commonTaxes.length > 0
                            ? commonTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;
                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      CGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div className="mb-3 cursor-pointer">
                          {uniqueTaxes && uniqueTaxes.length > 0
                            ? uniqueTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;

                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;

                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      CGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                      </>
                    ) : (
                      ""
                    )}
                    {discountOpen === true ? (
                      <div className="w-[100%] flex mt-4">
                        <Select
                          allowClear
                          value={discount}
                          onChange={(e, options) => {
                            setDiscount({
                              label: options && options.label,
                              value: e,
                            });
                            setTotalSectionData({
                              ...totalSectionData,
                              discountAmount: 0,
                              discountPercent: 0,
                            });
                            // if (options.label === "Display Before Tax") {
                            //   const updatedRows = calculateRows(
                            //     totalSectionData.discountAmount,
                            //     totalSectionData.discountPercent
                            //   );
                            //   setItemSelectedRows(updatedRows);
                            // }
                          }}
                          style={{
                            width: "50%",
                            height: 35,
                          }}
                          defaultValue={"Display After Tax"}
                          options={[
                            {
                              value: "Display Before Tax",
                              label: "Display Before Tax",
                            },
                            {
                              value: "Display After Tax",
                              label: "Display After Tax",
                            },
                          ]}
                        />
                        <Tooltip
                          title="Invoice discount will be split among items in the ratio of taxable amount"
                          placement="top"
                        >
                          <InfoCircleOutlined className="ml-3 16px mr-3" />
                        </Tooltip>
                        <Input
                          name="discountPercent"
                          value={totalSectionData.discountPercent}
                          onChange={(e) => handleSalesChange(e)}
                          type="text"
                          prefix={"% "}
                          placeholder="0"
                          className=" w-[40%] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1] bg-[#e9ecf1] mr-2 h-[25px]"
                        />
                        <p className="pr-2 pl-2">{" / "}</p>
                        <Input
                          name="discountAmount"
                          value={totalSectionData.discountAmount}
                          onChange={(e) => handleSalesChange(e)}
                          type="text"
                          prefix={"₹ "}
                          placeholder="0"
                          className="w-[40%] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1] bg-[#e9ecf1] mr-2 h-[25px]"
                        />
                        <CloseCircleOutlined
                          className="w-[15%] pl-5"
                          onClick={() => {
                            setTotalSectionData({
                              ...totalSectionData,
                              discountAmount: "",
                              discountPercent: "",
                            });
                            setDiscountOpen(false);
                          }}
                        />
                      </div>
                    ) : (
                      <div className="flex justify-between mb-3 text-[#488dff] cursor-pointer">
                        <div
                          className="purchase-label text-[13px]"
                          onClick={() => setDiscountOpen(true)}
                        >
                          <PlusOutlined /> Add Discount
                        </div>
                        <div>-₹.{" 0 "}</div>
                      </div>
                    )}
                    <div className="mt-2 purchase-label mb-3 cursor-pointer">
                      <div
                        style={{
                          pointerEvents: "none",
                          opacity: 1,
                        }}
                        className="w-[100%] flex justify-between"
                      >
                        <Checkbox
                          type="checkbox"
                          name="applyTcs"
                          height={14}
                          width={14}
                          // defaultChecked
                          value={applyTcs}
                          onChange={(e) => setApplyTcs(e.target.checked)}
                          className="w-[50%] text-[#084d7b]"
                        >
                          <p
                            className={
                              applyTcs === true
                                ? "mt-2 purchase-label text-[13px]"
                                : "purchase-label"
                            }
                          >
                            {" "}
                            Apply TCS{" "}
                          </p>
                        </Checkbox>
                        {applyTcs === true ? (
                          <Select
                            allowClear
                            style={{
                              width: "50%",
                              height: 40,
                            }}
                            value={tcsList}
                            onChange={(e) => setTcsList(e)}
                            placeholder="Select Tcs Rate"
                            dropdownRender={(menu) => (
                              <>
                                {menu}
                                <Divider
                                  style={{
                                    margin: "8px 0",
                                  }}
                                />
                                <Space
                                  style={{
                                    display: "flex",
                                    justifyContent: "center",
                                  }}
                                >
                                  <Button
                                    type="text"
                                    icon={<PlusOutlined />}
                                    onClick={addItem}
                                  >
                                    Add item
                                  </Button>
                                </Space>
                              </>
                            )}
                            options={[]}
                          />
                        ) : (
                          ""
                        )}
                      </div>
                      {applyTcs === true ? (
                        <div className="w-[100%] flex justify-end">
                          <Radio.Group
                            value={tcsAmount}
                            onChange={(e) => setTcsAmount(e.target.value)}
                            className="flex mt-4 ml-3 mr-3"
                          >
                            <Radio value={"Total Amount"}>Total Amount</Radio>
                            <Radio value={"Taxable Amount"}>
                              Taxable Amount
                            </Radio>
                          </Radio.Group>
                        </div>
                      ) : (
                        ""
                      )}
                    </div>
                  </div>
                )}
                <div className="p-6 border border-x-0 border-b-1 border-t-0">
                  <div className="w-[100%] mt-2 purchase-label flex justify-between mb-3 cursor-pointer">
                    <Checkbox
                      type="checkbox"
                      name="autoRoundfOff"
                      height={14}
                      width={14}
                      checked={autoRoundOff}
                      // value={autoRoundOff}
                      onChange={(e) => {
                        setAutoRoundOff(e.target.checked);
                        const isAutoRoundoffAmount =
                          e.target.checked === true
                            ? parseFloat(totalAmountRoundoff - netAmount)
                            : 0;
                        if (e.target.checked === true) {
                          setTotalSectionData({
                            ...totalSectionData,
                            autoRoundOffValue: isAutoRoundoffAmount,
                          });
                        } else {
                          setTotalSectionData({
                            ...totalSectionData,
                            autoRoundOffValue: isAutoRoundoffAmount,
                          });
                        }
                      }}
                      className="w-[50%] text-[#084d7b]"
                    >
                      <p
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className={
                          autoRoundOff === false
                            ? "mt-2 mb-2 text-[13px]"
                            : "mb-2 mt-3 text-[13px]"
                        }
                      >
                        {" "}
                        Auto Round Off{" "}
                      </p>
                    </Checkbox>
                    {autoRoundOff === false ? (
                      <Input
                        name="autoRoundOffValue"
                        value={totalSectionData.autoRoundOffValue}
                        onChange={(e) => handleSalesChange(e)}
                        addonBefore={
                          <Select
                            value={autoRoundOffMethod}
                            onChange={(e, options) =>
                              setAutoRoundOffMethod({
                                value: e,
                                label: options.label,
                              })
                            }
                            style={{
                              width: 100,
                              height: 25,
                              fontFamily: "Poppins",
                            }}
                            options={[
                              {
                                value: "add",
                                label: "+ Add",
                              },
                              {
                                value: "reduce",
                                label: "- Reduce",
                              },
                            ]}
                          />
                        }
                        type="text"
                        prefix={"₹ "}
                        placeholder="0"
                        className="w-[50%] h-[25px]"
                      />
                    ) : (
                      ""
                    )}
                  </div>
                  <div className="mt-5 font-semibold flex justify-between mb-3 cursor-pointer">
                    <h1 className="w-[50%] purchase-label text-[14px] mt-1">
                      Total Amount
                    </h1>
                    <h1 className="text-[16px]">
                      ₹.{" "}
                      {itemSelectedRows &&
                      itemSelectedRows.length > 0 &&
                      autoRoundOff === true
                        ? totalAmountRoundoff
                        : itemSelectedRows &&
                          itemSelectedRows.length > 0 &&
                          !autoRoundOff
                        ? netAmount && netAmount.toFixed(2)
                        : 0}
                    </h1>
                  </div>
                </div>

                {/* amount fully paid section */}
                <div className="mt-2 pb-5 border border-b-1 border-x-0 border-t-0 purchase-label mb-3 cursor-pointer">
                  <div className="mb-2 flex purchase-label text-[12px] justify-end pr-3">
                    Mark as Fully Paid
                    <Checkbox
                      type="checkbox"
                      name="fullyPaid"
                      height={14}
                      width={14}
                      checked={fullyPaid}
                      onChange={(e) => {
                        setFullyPaid(e.target.checked);
                        const totalReceivedAmount =
                          itemSelectedRows &&
                          itemSelectedRows.length > 0 &&
                          autoRoundOff === true
                            ? totalAmountRoundoff
                            : itemSelectedRows &&
                              itemSelectedRows.length > 0 &&
                              !autoRoundOff
                            ? netAmount && netAmount.toFixed(2)
                            : 0;
                        if (e.target.checked === true) {
                          setAmountPaid(totalReceivedAmount);
                        } else {
                          setAmountPaid(0);
                        }
                      }}
                      className="pl-2 text-[#084d7b]"
                    />
                  </div>
                  <div className="mt-2 w-[100%] pr-3 pl-3 pt-3 mb-5 flex justify-between">
                    <h1 className="w-[40%] font-normal purchase-label text-[12px] pl-3 mt-2">
                      Amount Received
                    </h1>
                    <Input
                      name="amountPaid"
                      value={amountPaid}
                      disabled={fullyPaid === true ? true : false}
                      onChange={(e) => setAmountPaid(e.target.value)}
                      addonAfter={
                        <Select
                          allowClear
                          value={amountPaidList}
                          disabled={fullyPaid === true ? true : false}
                          onChange={(value, options) => {
                            setAmountPaidList({
                              value: value,
                              label: options && options.label,
                            });
                            dispatch(
                              loadPartyAccountList({
                                organizationId: organizationId,
                              })
                            );
                            setAccountDetails([]);
                          }}
                          style={{
                            width: 100,
                            height: 25,
                          }}
                          options={
                            recordsMetaData
                              ? recordsMetaData.paymentModeOptions
                              : []
                          }
                        />
                      }
                      type="text"
                      prefix={"₹ "}
                      placeholder="0"
                      className="w-[60%] h-[25px]"
                    />
                  </div>
                  <div className="mt-2 mb-5 pr-3 pl-2 flex justify-end">
                    {amountPaidList !== "" &&
                    amountPaidList.value !== "66c9bd5ab3fca462ca48a87e" ? (
                      <Select
                        allowClear
                        className={
                          media == "xs" || media == "sm"
                            ? "h-[40px] w-[100%]"
                            : "h-[40px] w-[60%]"
                        }
                        value={accountDetails}
                        onChange={(e, options) =>
                          setAccountDetails({
                            value: e,
                            label: options && options.label,
                          })
                        }
                        options={partyAccountList}
                        rootClassName="purchase-label"
                        placeholder="Select Accounts"
                      />
                    ) : (
                      ""
                    )}
                  </div>
                </div>

                {/* Balance */}
                <div className="border border-b-1 border-x-0 border-t-0 mb-1 cursor-pointer">
                  <div className="w-[100%] pr-3 pl-3 mb-3 flex justify-between">
                    <h1 className="w-[40%] font-normal purchase-label text-[12px] pl-3 mt-1">
                      Balance Amount
                    </h1>
                    <h1 className="text-[16px] font-semibold">
                      ₹.{" "}
                      {itemSelectedRows &&
                      itemSelectedRows.length > 0 &&
                      (fullyPaid == "" || fullyPaid == false) &&
                      autoRoundOff === true
                        ? Math.round(totalBalanceAmount)
                        : itemSelectedRows &&
                          itemSelectedRows.length > 0 &&
                          !autoRoundOff
                        ? totalBalanceAmount &&
                          totalBalanceAmount.toFixed(2).toLocaleString("en-IN")
                        : 0}
                    </h1>
                  </div>
                </div>
                <div className="mt-3 p-3 text-[14px] mb-2 purchase-label mb-3 cursor-pointer">
                  <div className="flex justify-end">
                    <h1>Authorized signatory for</h1>
                    <p className="font-semibold ml-2">{organizationName}</p>
                  </div>
                  <div className="flex justify-end mt-2 mb-2 ml-10">
                    <Upload
                      // action="https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload"
                      listType="picture-card"
                      // fileList={fileList}
                      accept=".png, .jpeg"
                      maxCount={1}
                      // onPreview={handlePreview}
                      onChange={handleImageChange}
                      showUploadList={{
                        showDownloadIcon: true,
                        showRemoveIcon: false,
                      }}
                      beforeUpload={() => false}
                      onRemove={false}
                    >
                      {fileList.length >= 1 ? null : uploadButton}
                    </Upload>
                    {previewImage == "" &&
                    updatedData !== undefined &&
                    updatePreviewImage !== "" ? (
                      <Image src={updatePreviewImage} height={50} width={100} />
                    ) : !isEmpty(previewImage) ? (
                      <Image
                        wrapperStyle={{
                          display: "none",
                        }}
                        // preview={{
                        //   visible: previewOpen,
                        //   onVisibleChange: (visible) =>
                        //     setPreviewOpen(visible),
                        //   afterOpenChange: (visible) =>
                        //     !visible && setPreviewImage(""),
                        // }}
                        src={previewImage}
                      />
                    ) : (
                      ""
                    )}
                  </div>
                </div>
              </Col>
            </Row>
          </Col>
        </div>
        {/* Custom fields modal */}
        <Modal
          open={columnSettings}
          title="Show/Hide Columns in Invoice"
          onOk={() => setColumnSettings(false)}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          className="mt-[-70px]"
          onCancel={() => setColumnSettings(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{
              borderWidth: "0.2px",
              width: "110%",
              marginLeft: "-24px",
              marginTop: "-3px",
            }}
          />
          <Col className="mb-3">
            <div className="purchase-label flex uppercase text-[12px] bg-[#cdcccc63] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between">
              <h1 className="">Column Name</h1>
              <p>Show</p>
            </div>
            <div
              className={
                "purchase-label flex text-[12px] bg-[white] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between"
              }
            >
              <h1>Price/ Item(₹)</h1>
              <Switch
                value={salesData.price}
                onChange={(checked) =>
                  setSalesData({
                    ...salesData,
                    price: checked,
                  })
                }
              />
            </div>
            <div
              className={
                "purchase-label flex text-[12px] bg-[white] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between"
              }
            >
              <h1>Quantity</h1>
              <Switch
                value={salesData.quantity}
                onChange={(checked) =>
                  setSalesData({
                    ...salesData,
                    quantity: checked,
                  })
                }
              />
            </div>
            <div className="purchase-label mt-[-5px] flex uppercase text-[12px] bg-[#cdcccc63] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between">
              <h1 className="">Custom Column Name</h1>
              <p>Show</p>
            </div>
            <div
              className={
                "purchase-label flex text-[12px] bg-[white] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between"
              }
            >
              <h1>Travel</h1>
              <Switch
                value={salesData.travel}
                onChange={(checked) =>
                  setSalesData({
                    ...salesData,
                    travel: checked,
                  })
                }
              />
            </div>
            <div
              className={
                "purchase-label flex text-[12px] bg-[white] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between"
              }
            >
              <h1>Batch No</h1>
              <Switch
                value={salesData.batch}
                onChange={(checked) =>
                  setSalesData({
                    ...salesData,
                    batch: checked,
                  })
                }
              />
            </div>
            <div
              className={
                "purchase-label flex text-[12px] bg-[white] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between"
              }
            >
              <h1>Expiry Date</h1>
              <Switch
                value={salesData.expiryDate}
                onChange={(checked) =>
                  setSalesData({
                    ...salesData,
                    expiryDate: checked,
                  })
                }
              />
            </div>
            <div
              className={
                "purchase-label flex text-[12px] bg-[white] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between"
              }
            >
              <h1>mfgDate</h1>
              <Switch
                value={salesData.mfgDate}
                onChange={(checked) =>
                  setSalesData({
                    ...salesData,
                    mfgDate: checked,
                  })
                }
              />
            </div>
          </Col>
          <Col
            span={24}
            className="mt-3 mb-2 flex bg-[#ffb8001a] purchase-label text-[10px] terms-conditions-card mb-3 mt-1 pr-3"
          >
            <h1 className="flex font-bold ml-10">
              <p className="flex font-medium ml-2">
                To add Custom Item Columns - Go to Item settings from
                <p className="cursor-pointer flex ml-1 text-[blue]">
                  Items page (click here)
                </p>
              </p>
            </h1>
          </Col>
        </Modal>
        {/* settings Field Modal */}
        <Modal
          open={settingsFieldModal}
          onOk={createPrefixSettings}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          okButtonProps={{
            disabled: isPrefixButtonDisabled ? true : false,
          }}
          className="mt-[-30px]"
          onCancel={handleCancel}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Header className="bg-[#ffffff] mb-[-50px]">
            <Typography.Title
              style={{
                fontFamily: "Poppins",
                fontSize: "18px",
                marginLeft: "-50px",
              }}
            >
              Quick Sales Invoice Settings
            </Typography.Title>
          </Header>
          <Divider
            style={{ borderWidth: "0.2px", width: "110%", marginLeft: "-24px" }}
          />
          <Col span={24} className="">
            <div className="w-[100%] flex justify-between mb-2 mt-[-15px]">
              <h1 className="purchase-label text-[14px]">
                Sales Invoice Prefix & Invoice Number
              </h1>
              <Switch
                value={invoiceShow}
                onChange={(checked) => setInvoiceShow(checked)}
              />
            </div>
            {invoiceShow ? (
              <Row className="mt-2">
                <Col span={8} className="pr-3 purchase-label">
                  <Typography className="mb-1 purchase-label">
                    Prefix
                  </Typography>

                  <Input
                    name="prefix"
                    value={prefixSettings.prefix}
                    onChange={(e) => handleChange(e)}
                    placeholder="Enter Prefix"
                    className="p-2"
                  />
                  {prefixValidations === true &&
                  invoiceShow &&
                  isEmpty(prefixSettings.prefix) ? (
                    <p className="text-[red] text-[12px]">
                      The Prefix field is required
                    </p>
                  ) : (
                    ""
                  )}
                </Col>
                <Col span={8}>
                  <Typography className="mb-1 purchase-label">
                    Sequence Number
                  </Typography>

                  <Input
                    name="seqNo"
                    value={prefixSettings.seqNo}
                    onChange={(e) => handleChange(e)}
                    placeholder="Enter Seq No"
                    className="p-2 purchase-label"
                  />
                  {prefixValidations === true &&
                  invoiceShow &&
                  isEmpty(prefixSettings.seqNo) ? (
                    <p className="text-[red] text-[12px]">
                      The seq no field is required
                    </p>
                  ) : (
                    ""
                  )}
                </Col>
                <Col span={24} className="mt-2">
                  <Typography className="mb-1 purchase-label">
                    Sales Invoice Number:{" "}
                    {prefixSettings.prefix && prefixSettings.seqNo
                      ? prefixSettings.prefix + "" + prefixSettings.seqNo
                      : ""}
                  </Typography>
                </Col>
              </Row>
            ) : (
              ""
            )}
            <Divider
              style={{
                borderWidth: "0.2px",
                width: "110%",
                marginLeft: "-24px",
              }}
            />
          </Col>
          <Col span={24} className="">
            <div className="w-[100%] flex justify-between mb-2 mt-[-15px]">
              <h1 className="purchase-label text-[14px]">
                Show Sales Price while adding Items
              </h1>
              <Switch
                value={purchasePriceShow}
                onChange={(checked) => setPurchasePriceShow(checked)}
              />
            </div>
            <Divider
              style={{
                borderWidth: "0.2px",
                width: "110%",
                marginLeft: "-24px",
              }}
            />
          </Col>
          {/* <Col span={24} className="mt-[-8px]">
            <h1 className="purchase-label text-[12px] mb-1">Invoice Theme</h1>
            <Select
              value={invoiceTheme}
              className="h-[40px] w-[100%] purchase-label"
              placeholder="Select"
              onChange={(e) => setInvoiceTheme(e)}
              options={[
                {
                  value: "Stylish",
                  label: "Stylish",
                },
                {
                  value: "Advanced GST (Tally)",
                  label: "Advanced GST (Tally)",
                },
                {
                  value: "Advanced GST",
                  label: "Advanced GST",
                },
                {
                  value: "Billbook",
                  label: "Billbook",
                },
                {
                  value: "Advanced GST(A5)",
                  label: "Advanced GST(A5)",
                },
                {
                  value: "Billbook(A5)",
                  label: "Billbook(A5)",
                },
                {
                  value: "Modern",
                  label: "Modern",
                },
                {
                  value: "Simple",
                  label: "Simple",
                },
              ]}
            />
          </Col>
          <Col
            span={24}
            style={{
              background:
                "linear-gradient(95.43deg,#55ac68 11.97%,#4a965c 63.04%)",
            }}
            className="p-2 mt-4 rounded-md"
          >
            <div className="flex justify-between">
              <h1 className="text-[18px] w-[70%] text-[#ffffff]">
                Now customise Invoice
                <p>with ease</p>
              </h1>
              <Image
                src={InvoiceSettingLogo}
                preview={false}
                width={240}
                height={100}
              />
            </div>
          </Col> */}

          <Divider
            style={{ borderWidth: "0.2px", width: "110%", marginLeft: "-24px" }}
          />
        </Modal>

        {/* create party modal */}
        <Modal
          open={createPartyModal}
          title={
            partyMode === "Update" ? (
              <span className="font-label">Update New Party</span>
            ) : (
              <span className="font-label">Create New Party</span>
            )
          }
          onOk={() => {
            if (partyMode === "Update") {
              updatePartiesApi();
            } else {
              createPartiesApi();
            }
          }}
          okButtonProps={{
            disabled: isPartyButtonDisabled ? true : false,
          }}
          closeIcon
          maskClosable={false}
          okText={partyMode === "Update" ? "Update" : "Save"}
          width={600}
          className="mt-[-70px]"
          onCancel={() => setCreatePartyModal(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{ borderWidth: "0.2px", width: "109%", marginLeft: "-24px" }}
          />
          <Col span={24}>
            <Row className="mt-2 mb-2">
              <Col span={24} className="">
                <Typography className="text-[gray] input-required-label uppercase flex">
                  Customer Name
                  <p className="text-[red]">*</p>
                </Typography>
                <Input
                  name="partyName"
                  value={partyModalData.partyName}
                  onChange={(e) => handleModalChange(e)}
                  placeholder="Enter name"
                  className="p-2"
                />
                <p className="text-start text-[red] mt-2 mb-3">
                  {validations && isEmpty(partyModalData.partyName)
                    ? "the customer name field is required"
                    : ""}
                </p>
              </Col>
              <Col span={24} className="mt-2">
                <Typography className="text-[gray] input-label mb-1 uppercase">
                  Mobile Number
                </Typography>
                <Input
                  name="mobile"
                  value={partyModalData.mobile}
                  onChange={(e) => handleModalChange(e)}
                  placeholder="Enter Mobile No"
                  maxLength={10}
                  className="p-2"
                />
                <p className="text-start text-[red] mt-2 mb-3">
                  {validations && isEmpty(partyModalData.mobile)
                    ? "the party name field is required"
                    : ""}
                </p>
              </Col>
              <Col span={24} className="mt-3">
                <div className="">
                  {addAddressShow === true ? (
                    <Row>
                      <Col
                        span={24}
                        className="mt-2 bg-[#f3f3f3] rounded-md p-2 flex justify-between cursor-pointer"
                      >
                        <h1
                          style={{
                            fontFamily: "Poppins",
                            fontSize: "13px",
                          }}
                        >
                          Add Address
                        </h1>
                        <p
                          className="text-[#df121c]"
                          style={{
                            fontFamily: "Poppins",
                            fontSize: "13px",
                          }}
                          onClick={() => setAddAddressShow(false)}
                        >
                          Remove
                        </p>
                      </Col>
                      <Col span={24} className="mt-3">
                        <Typography className="text-[gray] flex input-required-label uppercase">
                          Billing Address
                          <p className="text-[#df121c]">*</p>
                        </Typography>
                        <Input.TextArea
                          name="billingAddress"
                          value={partyModalData.billingAddress}
                          onChange={(e) => handleModalChange(e)}
                          placeholder="Enter Billing Address"
                          className="p-3 h-[35px]"
                        />
                        <p className="text-start text-[red] mt-2 mb-3">
                          {validations && isEmpty(partyModalData.billingAddress)
                            ? "the billing address field is required"
                            : ""}
                        </p>
                      </Col>
                      <Col span={12} className="mt-2 pr-3">
                        <Typography className="text-[gray] input-label uppercase mb-1">
                          State <p className="text-[#df121c]">*</p>
                        </Typography>
                        <Select
                          allowClear
                          style={{
                            width: 250,
                            height: 40,
                          }}
                          value={stateData}
                          onChange={(e) => setStateData(e)}
                          placeholder="Select State"
                          options={
                            recordsMetaData ? recordsMetaData.stateOptions : []
                          }
                        />
                        <p className="text-start text-[red] mt-2 mb-3">
                          {validations && isEmpty(stateData)
                            ? "the state field is required"
                            : ""}
                        </p>
                      </Col>
                      <Col span={12} className="mt-2 pl-3">
                        <Typography className="text-[gray] input-label uppercase mb-1">
                          Pincode <p className="text-[#df121c]">*</p>
                        </Typography>
                        <Input
                          name="pincode"
                          value={pincode}
                          onChange={(e) => {
                            const name = "pincode";
                            const validationRules = {
                              pincode: /^[0-9]*$/,
                            };
                            if (validationRules[name]) {
                              if (
                                validationRules[name].test(e.target.value) ||
                                e.target.value === ""
                              ) {
                                setPincode(e.target.value);
                              }
                            }

                            axios
                              .get(
                                `https://api.postalpincode.in/pincode/${e.target.value}`
                              )
                              .then((res) => {
                                if (e.target.value.length === 6) {
                                  setPartyModalData({
                                    ...partyModalData,
                                    cityName:
                                      res &&
                                      res.data &&
                                      res.data.length > 0 &&
                                      res.data[0].PostOffice !== null
                                        ? res.data[0].PostOffice[0].District
                                        : "",
                                  });
                                } else {
                                  setPartyModalData({
                                    ...partyModalData,
                                    cityName: "",
                                  });
                                }
                              });
                          }}
                          maxLength={6}
                          placeholder="Enter pincode"
                          className="p-2 text-semibold"
                        />
                        <p className="text-start text-[red] mt-2 mb-3">
                          {validations && isEmpty(pincode)
                            ? "the pincode field is required"
                            : ""}
                        </p>
                      </Col>
                      <Col span={24} className="mt-2">
                        <Typography className="text-[gray] input-label uppercase">
                          City
                        </Typography>
                        <Input
                          name="cityName"
                          value={partyModalData.cityName}
                          onChange={(e) => handleModalChange(e)}
                          placeholder="Enter City"
                          className="p-2 text-semibold"
                        />
                      </Col>
                      <Col span={24} className="mt-3 mb-1">
                        <div className="flex">
                          <Checkbox
                            type="checkbox"
                            name="sameAs"
                            height={14}
                            width={14}
                            defaultChecked
                            value={sameAs}
                            onChange={(e) => setSameAs(e.target.checked)}
                            className="text-[#084d7b]"
                          >
                            Same as Billing Address
                          </Checkbox>
                        </div>
                      </Col>
                    </Row>
                  ) : (
                    <div
                      onClick={() => setAddAddressShow(true)}
                      className="mb-3 flex text-[#488dff] cursor-pointer"
                      style={{
                        fontFamily: "Poppins",
                      }}
                    >
                      <PlusOutlined /> Add Address{" "}
                      <p className="text-[#df121c]">*</p>
                    </div>
                  )}
                  {addGstShow === true ? (
                    <Row>
                      <Col
                        span={24}
                        className="mt-2 bg-[#f3f3f3] rounded-md p-2 flex justify-between cursor-pointer"
                      >
                        <h1
                          style={{
                            fontFamily: "Poppins",
                            fontSize: "13px",
                          }}
                        >
                          Add GST (Optional)
                        </h1>
                        <p
                          style={{
                            fontFamily: "Poppins",
                            fontSize: "13px",
                          }}
                          className="text-[#df121c]"
                          onClick={() => setAddGstShow(false)}
                        >
                          Remove
                        </p>
                      </Col>

                      <Col span={24} className="mt-2">
                        <Typography className="text-[gray] input-label uppercase">
                          GSTIN
                        </Typography>
                        <Input
                          name="gstIn"
                          value={partyModalData.gstIn}
                          onChange={(e) => handleModalChange(e)}
                          placeholder="Enter gstIn"
                          className="p-2 text-semibold"
                        />
                      </Col>
                    </Row>
                  ) : (
                    <div
                      onClick={() => setAddGstShow(true)}
                      className="mt-3 text-[#488dff] cursor-pointer"
                      style={{
                        fontFamily: "Poppins",
                      }}
                    >
                      <PlusOutlined /> Add GSTIN (Optional)
                    </div>
                  )}
                </div>
              </Col>
            </Row>
          </Col>
          <Col
            span={24}
            className="mt-3 mb-2 bg-[#ffb8001a] purchase-label text-[12px] terms-conditions-card pr-3"
          >
            <h1 className="flex justify-center font-bold ml-15">
              <p
                style={{
                  fontFamily: "Poppins",
                  fontSize: "13px",
                }}
                className="flex font-medium ml-2"
              >
                You can add Custom Fields from
                <p className="cursor-pointer flex ml-1 text-[blue]">
                  Party settings
                </p>
              </p>
            </h1>
          </Col>

          <Divider
            style={{ borderWidth: "0.2px", width: "109%", marginLeft: "-24px" }}
          />
        </Modal>
        {/* Tcs rate Modal */}
        <Modal
          open={tcsRateModal}
          title="Add Tcs Rate"
          onOk={() => setTcsRateModal(false)}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          onCancel={() => setTcsRateModal(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{ borderWidth: "0.2px", width: "110%", marginLeft: "-24px" }}
          />
          <Col span={24} className="mt-[-10px]">
            <Row className="mt-2">
              <Col span={24} className="mb-3">
                <Typography className="mb-1">Tax Name</Typography>
                <Input
                  name="tcsTaxName"
                  value={totalSectionData.tcsTaxName}
                  onChange={(e) => handleSalesChange(e)}
                  placeholder="Enter Tax Name"
                  className="p-2"
                />
              </Col>
              <Col span={24} className="mb-3">
                <Typography className="mb-1">Section Name</Typography>
                <Input
                  name="tcsSectionName"
                  value={totalSectionData.tcsSectionName}
                  onChange={(e) => handleSalesChange(e)}
                  placeholder="Enter Section Name"
                  className="p-2"
                />
              </Col>
              <Col span={24} className="mb-3">
                <Typography className="mb-1">Enter Rate (%)</Typography>
                <Input
                  name="tcsRatePercent"
                  value={totalSectionData.tcsRatePercent}
                  onChange={(e) => handleSalesChange(e)}
                  placeholder="Enter Rate"
                  className="p-2"
                />
                <Typography className="mb-1 text-[red] text-[12px]">
                  {totalSectionData.tcsRatePercent > 100
                    ? "Please enter a rate between 0 and 100"
                    : ""}
                </Typography>
              </Col>
            </Row>
          </Col>

          <Divider
            style={{ borderWidth: "0.2px", width: "110%", marginLeft: "-24px" }}
          />
        </Modal>
        {/* Tds rate Modal */}
        <Modal
          open={tdsRateModal}
          title="Add Tds Rate"
          onOk={() => setTdsRateModal(false)}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          onCancel={() => setTdsRateModal(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{ borderWidth: "0.2px", width: "110%", marginLeft: "-24px" }}
          />
          <Col span={24} className="mt-[-10px]">
            <Row className="mt-2">
              <Col span={24} className="mb-3">
                <Typography className="mb-1">Tax Name</Typography>
                <Input
                  name="tdsTaxName"
                  value={totalSectionData.tdsTaxName}
                  onChange={(e) => handleSalesChange(e)}
                  placeholder="Enter Tax Name"
                  className="p-2"
                />
              </Col>
              <Col span={24} className="mb-3">
                <Typography className="mb-1">Section Name</Typography>
                <Input
                  name="tdsSectionName"
                  value={totalSectionData.tdsSectionName}
                  onChange={(e) => handleSalesChange(e)}
                  placeholder="Enter Section Name"
                  className="p-2"
                />
              </Col>
              <Col span={24} className="mb-3">
                <Typography className="mb-1">Enter Rate (%)</Typography>
                <Input
                  name="tdsRatePercent"
                  value={totalSectionData.tdsRatePercent}
                  onChange={(e) => handleSalesChange(e)}
                  placeholder="Enter Rate"
                  className="p-2"
                />
                <Typography className="mb-1 text-[red] text-[12px]">
                  {totalSectionData.tdsRatePercent > 100
                    ? "Please enter a rate between 0 and 100"
                    : ""}
                </Typography>
              </Col>
            </Row>
          </Col>

          <Divider
            style={{ borderWidth: "0.2px", width: "110%", marginLeft: "-24px" }}
          />
        </Modal>

        {/* item create Modal */}
        <Modal
          open={itemModal}
          title={<span className="font-label">Add Items</span>}
          onOk={() => setItemModal(false)}
          closeIcon
          maskClosable={false}
          okText={"Done"}
          width={"80%"}
          className="mt-[-60px]"
          onCancel={() => setItemModal(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider className="purchase-divider" />
          <Col span={24} className="mt-[-10px]">
            <Row>
              <Col span={8} className="pr-3">
                <AutoComplete
                  // options={itemOptions}
                  style={{
                    width: 170,
                    marginRight: "10px",

                    fontFamily: "Poppins",
                  }}
                >
                  <Input.Search
                    size="large"
                    name="itemSearch"
                    value={itemSearch}
                    onChange={(e) => handleItemSearch(e)}
                    placeholder="Search Items"
                    className="purchase-label"
                  />
                </AutoComplete>
              </Col>
              {scanQrModal === true ? (
                <Col span={6} className="pr-3"></Col>
              ) : (
                <Col span={6} className="pr-3">
                  <Select
                    style={{
                      width: 220,
                      height: 40,
                    }}
                    value={itemCategory}
                    onChange={(e) => {
                      setItemCategory(e);
                      if (!isEmpty(e)) {
                        const filterRows =
                          itemRows.length > 0 &&
                          itemRows.filter((data) => data.categoryId === e);
                        const filteredData =
                          filterRows.length > 0 && filterRows;
                        setItemRows(filteredData);
                      }
                    }}
                    suffixIcon={
                      !isEmpty(itemCategory) ? (
                        <CloseCircleOutlined
                          onClick={() => {
                            setItemCategory([]);
                            setItemRows(itemsDataTable);
                          }}
                          className="text-[12px]"
                        />
                      ) : (
                        <SearchOutlined className="text-[12px]" />
                      )
                    }
                    className="purchase-label"
                    placeholder="Select Category"
                    dropdownRender={(menu) => (
                      <>
                        {menu}
                        <Divider
                          style={{
                            margin: "8px 0",
                          }}
                        />
                        <div className="w-[100%]">
                          <Button
                            type="dashed"
                            className="w-[100%]"
                            style={{
                              fontFamily: "Poppins",
                            }}
                            icon={<PlusOutlined />}
                            onClick={() => {
                              setItemCategoryModal(true);
                              setCategoryAdditionalFields(false);
                            }}
                          >
                            Add item
                          </Button>
                        </div>
                      </>
                    )}
                    options={categoryOptions}
                  />
                </Col>
              )}

              <Col
                md={10}
                lg={10}
                xl={10}
                xxl={10}
                sm={24}
                xs={24}
                className="flex justify-end"
              >
                {" "}
                <div
                  onClick={() => setCreateItemModal(true)}
                  className="w-[60%] purchase-label text-[13px] border text-[#1677ff] border-blue-400 text-center  rounded-md pl-8 pr-8 p-2 cursor-pointer"
                >
                  <PlusOutlined className="mr-1" /> Create New Item
                </div>
              </Col>
            </Row>
            <Row>
              <Col
                span={24}
                className={
                  itemRows && (itemRows.length === 1 || itemRows.length === 2)
                    ? "add-purchase-invoice-serial-main-details"
                    : "add-purchase-invoice-serial-item-main mt-3"
                }
              >
                <table
                  className={
                    itemRows && (itemRows.length === 1 || itemRows.length === 2)
                      ? "add-purchase-invoice-item-main-two-array"
                      : "add-purchase-invoice-item-main table-responsive"
                  }
                >
                  <thead>
                    <tr>
                      <th className="w-[15%] table-purchase-head uppercase text-[12px] font-medium">
                        Item Name
                      </th>
                      <th className="w-[10%] table-purchase-head uppercase text-[12px] font-medium">
                        Item Code
                      </th>
                      <th className="w-[10%] table-purchase-head uppercase text-[12px] font-medium">
                        Sales Price
                      </th>

                      <th className="table-purchase-head mt-1 flex uppercase text-[12px] font-medium">
                        <h1> Purchase Price </h1>{" "}
                        {/* <CloseCircleOutlined
                          onClick={() => setSalesPriceModal(true)}
                          className="text-[10px] ml-2 text-[black]"
                        /> */}
                      </th>

                      <th className="w-[15%] table-purchase-head uppercase text-[12px] font-medium">
                        Current Stock
                      </th>
                      <th className="w-[35%] table-purchase-head uppercase text-[12px] font-medium">
                        Quantity
                      </th>

                      {/* <th className="table-head uppercase text-[12px] font-medium">
                        <div
                          className="cursor-pointer"
                          onClick={() => setColumnSettings(true)}
                        >
                          
                        </div>
                      </th> */}
                    </tr>
                  </thead>
                  <tbody>
                    {scanQrModal === true ? (
                      <tr key={0} className="text-center">
                        <td
                          colSpan={7}
                          className="cursor-pointer text-center pt-5 pb-5 pl-5 pr-5"
                        >
                          <Image
                            src={qrCodeLogo}
                            preview={false}
                            width={350}
                            height={100}
                          />
                        </td>
                      </tr>
                    ) : (
                      <>
                        {itemRows &&
                        itemRows.length > 0 &&
                        itemRows[0].itemId ? (
                          itemRows.map((data, index) => {
                            const quantitySelected =
                              itemSelectedRows &&
                              itemSelectedRows.length >= 1 &&
                              itemSelectedRows[0].itemId &&
                              itemSelectedRows.find(
                                (item) => item._id == data._id
                              );
                            data.quantityCount =
                              !isEmpty(quantitySelected) &&
                              quantitySelected.quantityCount
                                ? quantitySelected.quantityCount
                                : data.quantityCount;
                            // data.serialDetails =
                            // !isEmpty(quantitySelected) && quantitySelected
                            //   ? quantitySelected.serialDetails
                            //   : data.serialDetails;
                            return (
                              // (
                              <tr key={index} className="table-purchase-row">
                                <td
                                  className="table-purchase-data flex"
                                  // onClick={() => setExpandable(true)}
                                >
                                  <Checkbox
                                    type="checkbox"
                                    name="itemChecked"
                                    height={14}
                                    width={14}
                                    checked={
                                      // data.quantityCount !== 0 ||
                                      // ||
                                      itemSelectedRows.some(
                                        (selected) => selected._id == data._id
                                      )
                                    }
                                    value={data.itemChecked}
                                    onChange={(e) =>
                                      handleItemChange(
                                        e,
                                        "itemChecked",
                                        index,
                                        data
                                      )
                                    }
                                    className="mr-2 text-[#084d7b]"
                                  />
                                  <p className="mt-1">{data.itemName}</p>
                                </td>
                                <td className="table-purchase-data">
                                  {data.itemCode}
                                </td>
                                <td className="table-purchase-data">
                                  {data.salesPrice
                                    ? parseFloat(data.salesPrice).toFixed(2)
                                    : ""}
                                </td>
                                <td className="table-purchase-data">
                                  {data.purchasePrice}
                                </td>
                                <td className="uppercase font-semibold table-purchase-data">
                                  {data.stockQTY}
                                </td>
                                <td className="table-purchase-data">
                                  {data.batchDetails &&
                                  data.batchDetails.length > 0 ? (
                                    <div className="flex">
                                      <div className="w-[45%] flex justify-between border border-1 text-center rounded-md p-1 cursor-pointer">
                                        <div className="flex">
                                          <p
                                            className="pl-3 pr-3 p-1 rounded-md bg-[#488dff] text-[#ffffff]"
                                            onClick={() => {
                                              data.quantityCount = parseInt(
                                                data.quantityCount - 1
                                              );
                                              let newSelecteds = [];

                                              newSelecteds =
                                                data.quantityCount < 1
                                                  ? itemSelectedRows.filter(
                                                      (item) =>
                                                        item._id !== data._id
                                                    )
                                                  : data.quantityCount >= 1 &&
                                                    newSelecteds.concat(
                                                      itemSelectedRows,
                                                      data
                                                    );

                                              const itemSelectedFilteredRows =
                                                newSelecteds &&
                                                newSelecteds.length > 0
                                                  ? newSelecteds.filter(
                                                      (data) =>
                                                        !isEmpty(data.itemName)
                                                    )
                                                  : [];

                                              const itemSelectedArrays =
                                                newSelecteds &&
                                                itemSelectedFilteredRows &&
                                                itemSelectedFilteredRows.length >
                                                  0
                                                  ? itemSelectedFilteredRows.map(
                                                      (data, index) => {
                                                        const discountedPrice =
                                                          data.quantityCount &&
                                                          data.salesPrice &&
                                                          data.isWithTax ===
                                                            true
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.salesPriceValue
                                                              )
                                                            : !isUndefined(
                                                                data.quantityCount
                                                              ) &&
                                                              data.salesPrice &&
                                                              (data.isWithoutTax ===
                                                                "" ||
                                                                data.isWithoutTax ===
                                                                  true)
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.salesPrice
                                                              )
                                                            : isUndefined(
                                                                data.quantityCount
                                                              ) &&
                                                              data.salesPrice !==
                                                                0
                                                            ? data.salesPrice
                                                            : 0;
                                                        const discountPriceValue =
                                                          data.discountPrice !==
                                                          ""
                                                            ? Number(
                                                                data.discountPrice
                                                              )
                                                            : 0;
                                                        const totalPriceData =
                                                          data.discountPrice !==
                                                            "" &&
                                                          data.discountPrice > 0
                                                            ? parseFloat(
                                                                discountedPrice -
                                                                  discountPriceValue
                                                              )
                                                            : discountedPrice;
                                                        const taxPercentValues =
                                                          parseFloat(
                                                            data.taxPercentageName
                                                          );
                                                        const taxPercentNameValues =
                                                          parseFloat(
                                                            data.taxPercentageValue
                                                          );
                                                        const taxItemValue =
                                                          data.taxPercentageName
                                                            ? parseFloat(
                                                                totalPriceData *
                                                                  taxPercentValues
                                                              )
                                                            : parseFloat(
                                                                totalPriceData *
                                                                  taxPercentNameValues
                                                              );
                                                        // const taxItemNameValue =
                                                        //   parseFloat(
                                                        //     totalPriceData *
                                                        //       taxPercentNameValues
                                                        //   );
                                                        const gstInclusion =
                                                          data.taxPercentageValue
                                                            ? Number(100) +
                                                              Number(
                                                                data.taxPercentageValue
                                                              )
                                                            : Number(100) +
                                                              Number(
                                                                data.taxPercentageName
                                                              );

                                                        const taxPriceData =
                                                          data.salesPrice == 0
                                                            ? 0
                                                            : (data &&
                                                                data.taxPercentageName ===
                                                                  "Exempted") ||
                                                              (data &&
                                                                data.taxPercentageName ===
                                                                  "None")
                                                            ? 0
                                                            : data.taxPercentageName !==
                                                                undefined &&
                                                              (data.isWithoutTax ==
                                                                "" ||
                                                                data.isWithoutTax ==
                                                                  true)
                                                            ? parseFloat(
                                                                taxItemValue /
                                                                  100
                                                              )
                                                            : data.taxPercentageName !==
                                                                undefined &&
                                                              data.isWithTax ==
                                                                true
                                                            ? Number(
                                                                taxItemValue
                                                              ) /
                                                              Number(
                                                                gstInclusion
                                                              ).toFixed(2)
                                                            : 0;
                                                        const salesPrice =
                                                          data.isWithTax == true
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.salesPriceValue -
                                                                  taxPriceData
                                                              )
                                                            : data.isWithoutTax ==
                                                              true
                                                            ? data.salesPrice
                                                            : data.salesPrice;
                                                        const totalSetAmountData =
                                                          taxPriceData !==
                                                            undefined &&
                                                          data.isWithoutTax ==
                                                            true
                                                            ? parseFloat(
                                                                totalPriceData +
                                                                  taxPriceData
                                                              )
                                                            : data.isWithTax ==
                                                                true &&
                                                              taxPriceData !==
                                                                undefined &&
                                                              data.discountPrice >
                                                                0
                                                            ? Number(
                                                                totalPriceData
                                                              )
                                                            : data.isWithTax ==
                                                                true &&
                                                              taxPriceData !==
                                                                undefined
                                                            ? Number(
                                                                salesPrice
                                                              ) +
                                                              Number(
                                                                taxPriceData
                                                              )
                                                            : totalPriceData;
                                                        const totalPrice =
                                                          totalSetAmountData;

                                                        return {
                                                          index: index + 1,
                                                          itemName:
                                                            data.itemName,
                                                          itemNameValue:
                                                            data.itemName,
                                                          itemChecked:
                                                            data.quantityCount <
                                                            1
                                                              ? false
                                                              : true,
                                                          _id: data._id,
                                                          itemCode:
                                                            data.itemCode
                                                              ? data.itemCode
                                                              : "--",
                                                          itemDescription:
                                                            data.itemDescription,
                                                          salesPrice:
                                                            data.salesPrice
                                                              ? salesPrice
                                                              : "",
                                                          purchasePrice:
                                                            data.purchasePrice
                                                              ? parseFloat(
                                                                  data.purchasePrice
                                                                ).toFixed(2)
                                                              : 0,

                                                          isWithTax:
                                                            data.isWithTax
                                                              ? data.isWithTax
                                                              : "",
                                                          isWithoutTax:
                                                            data.isWithoutTax
                                                              ? data.isWithoutTax
                                                              : "",
                                                          stockQTY:
                                                            data.noofStock
                                                              ? data.noofStock
                                                              : "--",
                                                          batchDetails:
                                                            data.batchDetails,
                                                          createdAt:
                                                            data.createdAt,
                                                          createdBy:
                                                            data.createdBy,
                                                          customFields:
                                                            data.customFields,
                                                          categoryId:
                                                            data.categoryId,
                                                          categoryName:
                                                            data.categoryName,
                                                          categoryNameValue:
                                                            data.categoryName,
                                                          taxPercentageId:
                                                            data.taxPercentageId !==
                                                            null
                                                              ? data.taxPercentageId
                                                              : "66f68f17cf8942d1531c55f4",
                                                          taxPercentageName:
                                                            data.taxPercentageName !==
                                                            null
                                                              ? data.taxPercentageName
                                                              : "0%",
                                                          taxPercentageValue:
                                                            data.taxPercentageValue !==
                                                            null
                                                              ? data.taxPercentageValue
                                                              : data.taxPercentageName !==
                                                                null
                                                              ? data.taxPercentageName
                                                              : 0,
                                                          serialMeasuringId:
                                                            data.serialMeasuringId,
                                                          serialMeasuringName:
                                                            data.serialMeasuringName,
                                                          image: data.image,
                                                          itemCodeValue:
                                                            data.itemCode,
                                                          salesPriceValue:
                                                            data.salesPriceValue &&
                                                            parseFloat(
                                                              data.salesPriceValue
                                                            ).toFixed(2),
                                                          purchasePriceValue:
                                                            data.purchasePriceValue &&
                                                            parseFloat(
                                                              data.purchasePriceValue
                                                            ).toFixed(2),
                                                          discountPrice:
                                                            !isUndefined(
                                                              data.discountPrice
                                                            )
                                                              ? data.discountPrice
                                                              : 0,
                                                          discountPercentage:
                                                            !isUndefined(
                                                              data.discountPercentage
                                                            )
                                                              ? data.discountPercentage
                                                              : 0,
                                                          taxPercentage:
                                                            data.taxPercentage,
                                                          itemId: data._id,
                                                          taxValue:
                                                            taxPriceData,
                                                          totalAmount:
                                                            totalPrice &&
                                                            parseFloat(
                                                              totalPrice
                                                            ).toFixed(2),
                                                          quantityCount:
                                                            data.quantityCount
                                                              ? data.quantityCount
                                                              : 1,
                                                          categoryIdValue:
                                                            data.categoryId,
                                                          hsnCode: data.hsnCode,
                                                          descriptionValue:
                                                            data.description,
                                                          isProduct:
                                                            data.isProduct,
                                                          isService:
                                                            data.isService,
                                                          measuringId:
                                                            data.measuringId,
                                                          description:
                                                            data.description,
                                                          serialDetails:
                                                            data.serialDetails,
                                                          updatedAt:
                                                            data.updatedAt,
                                                          status: data.status,
                                                        };
                                                      }
                                                    )
                                                  : [];

                                              const filteredData =
                                                Object.values(
                                                  itemSelectedArrays.reduce(
                                                    (acc, item) => {
                                                      if (
                                                        !acc[item._id] ||
                                                        acc[item._id]
                                                          .quantityCount >
                                                          item.quantityCount
                                                      ) {
                                                        acc[item._id] = item;
                                                      }
                                                      return acc;
                                                    },
                                                    {}
                                                  )
                                                );
                                              setItemSelectedRows(filteredData);
                                              setPageRender(!pageRender);
                                            }}
                                          >
                                            <h1 className="text-[15px] purchase-label font-semibold">
                                              -
                                            </h1>
                                          </p>
                                          <h1 className="text-[14px] font-semibold purchase-label pt-1 pr-3 pl-3">
                                            {data.quantityCount !== "" ||
                                            data.quantityCount > 0
                                              ? data.quantityCount
                                              : 0}
                                          </h1>
                                          <p
                                            onClick={() => {
                                              data.quantityCount = parseInt(
                                                data.quantityCount + 1
                                              );

                                              let newSelecteds = [];
                                              if (data.quantityCount >= 1) {
                                                newSelecteds =
                                                  data.quantityCount >= 1 &&
                                                  newSelecteds.concat(
                                                    itemSelectedRows,
                                                    data
                                                  );
                                                const itemSelectedFilteredRows =
                                                  newSelecteds &&
                                                  newSelecteds.length > 0
                                                    ? newSelecteds.filter(
                                                        (data) =>
                                                          !isEmpty(
                                                            data.itemName
                                                          )
                                                      )
                                                    : [];
                                                const itemSelectedArrays =
                                                  newSelecteds &&
                                                  itemSelectedFilteredRows &&
                                                  itemSelectedFilteredRows.length >
                                                    0
                                                    ? itemSelectedFilteredRows.map(
                                                        (data, index) => {
                                                          const discountedPrice =
                                                            data.quantityCount &&
                                                            data.salesPrice &&
                                                            data.isWithTax ===
                                                              true
                                                              ? parseFloat(
                                                                  data.quantityCount *
                                                                    data.salesPriceValue
                                                                )
                                                              : !isUndefined(
                                                                  data.quantityCount
                                                                ) &&
                                                                data.salesPrice &&
                                                                (data.isWithoutTax ===
                                                                  "" ||
                                                                  data.isWithoutTax ===
                                                                    true)
                                                              ? parseFloat(
                                                                  data.quantityCount *
                                                                    data.salesPrice
                                                                )
                                                              : isUndefined(
                                                                  data.quantityCount
                                                                ) &&
                                                                data.salesPrice !==
                                                                  0
                                                              ? data.salesPrice
                                                              : 0;
                                                          const discountPriceValue =
                                                            data.discountPrice !==
                                                            ""
                                                              ? Number(
                                                                  data.discountPrice
                                                                )
                                                              : 0;
                                                          const totalPriceData =
                                                            data.discountPrice !==
                                                              "" &&
                                                            data.discountPrice >
                                                              0
                                                              ? parseFloat(
                                                                  discountedPrice -
                                                                    discountPriceValue
                                                                )
                                                              : discountedPrice;
                                                          const taxPercentValues =
                                                            parseFloat(
                                                              data.taxPercentageName
                                                            );
                                                          const taxPercentNameValues =
                                                            parseFloat(
                                                              data.taxPercentageValue
                                                            );
                                                          const taxItemValue =
                                                            data.taxPercentageName
                                                              ? parseFloat(
                                                                  totalPriceData *
                                                                    taxPercentValues
                                                                )
                                                              : parseFloat(
                                                                  totalPriceData *
                                                                    taxPercentNameValues
                                                                );
                                                          // const taxItemNameValue =
                                                          //   parseFloat(
                                                          //     totalPriceData *
                                                          //       taxPercentNameValues
                                                          //   );
                                                          const gstInclusion =
                                                            data.taxPercentageValue
                                                              ? Number(100) +
                                                                Number(
                                                                  data.taxPercentageValue
                                                                )
                                                              : Number(100) +
                                                                Number(
                                                                  data.taxPercentageName
                                                                );

                                                          const taxPriceData =
                                                            data.salesPrice == 0
                                                              ? 0
                                                              : (data &&
                                                                  data.taxPercentageName ===
                                                                    "Exempted") ||
                                                                (data &&
                                                                  data.taxPercentageName ===
                                                                    "None")
                                                              ? 0
                                                              : data.taxPercentageName !==
                                                                  undefined &&
                                                                (data.isWithoutTax ==
                                                                  "" ||
                                                                  data.isWithoutTax ==
                                                                    true)
                                                              ? parseFloat(
                                                                  taxItemValue /
                                                                    100
                                                                )
                                                              : data.taxPercentageName !==
                                                                  undefined &&
                                                                data.isWithTax ==
                                                                  true
                                                              ? Number(
                                                                  taxItemValue
                                                                ) /
                                                                Number(
                                                                  gstInclusion
                                                                ).toFixed(2)
                                                              : 0;
                                                          const salesPrice =
                                                            data.isWithTax ==
                                                            true
                                                              ? parseFloat(
                                                                  data.quantityCount *
                                                                    data.salesPriceValue -
                                                                    taxPriceData
                                                                )
                                                              : data.isWithoutTax ==
                                                                true
                                                              ? data.salesPrice
                                                              : data.salesPrice;
                                                          const totalSetAmountData =
                                                            taxPriceData !==
                                                              undefined &&
                                                            data.isWithoutTax ==
                                                              true
                                                              ? parseFloat(
                                                                  totalPriceData +
                                                                    taxPriceData
                                                                )
                                                              : data.isWithTax ==
                                                                  true &&
                                                                taxPriceData !==
                                                                  undefined &&
                                                                data.discountPrice >
                                                                  0
                                                              ? Number(
                                                                  totalPriceData
                                                                )
                                                              : data.isWithTax ==
                                                                  true &&
                                                                taxPriceData !==
                                                                  undefined
                                                              ? Number(
                                                                  salesPrice
                                                                ) +
                                                                Number(
                                                                  taxPriceData
                                                                )
                                                              : totalPriceData;
                                                          const totalPrice =
                                                            totalSetAmountData;
                                                          return {
                                                            index: index + 1,
                                                            itemName:
                                                              data.itemName,
                                                            itemNameValue:
                                                              data.itemName,
                                                            itemChecked:
                                                              data.quantityCount <
                                                              1
                                                                ? false
                                                                : true,
                                                            _id: data._id,
                                                            itemCode:
                                                              data.itemCode
                                                                ? data.itemCode
                                                                : "--",
                                                            salesPrice:
                                                              data.salesPrice
                                                                ? salesPrice
                                                                : "",
                                                            purchasePrice:
                                                              data.purchasePrice
                                                                ? parseFloat(
                                                                    data.purchasePrice
                                                                  ).toFixed(2)
                                                                : 0,

                                                            isWithTax:
                                                              data.isWithTax
                                                                ? data.isWithTax
                                                                : "",
                                                            isWithoutTax:
                                                              data.isWithoutTax
                                                                ? data.isWithoutTax
                                                                : "",
                                                            itemDescription:
                                                              data.itemDescription,
                                                            stockQTY:
                                                              data.noofStock
                                                                ? data.noofStock
                                                                : "--",
                                                            batchDetails:
                                                              data.batchDetails,
                                                            createdAt:
                                                              data.createdAt,
                                                            createdBy:
                                                              data.createdBy,
                                                            customFields:
                                                              data.customFields,
                                                            itemId: data._id,
                                                            categoryId:
                                                              data.categoryId,
                                                            categoryName:
                                                              data.categoryName,
                                                            categoryNameValue:
                                                              data.categoryName,
                                                            taxPercentageId:
                                                              data.taxPercentageId !==
                                                              null
                                                                ? data.taxPercentageId
                                                                : "66f68f17cf8942d1531c55f4",
                                                            taxPercentageName:
                                                              data.taxPercentageName !==
                                                              null
                                                                ? data.taxPercentageName
                                                                : "0%",
                                                            taxPercentageValue:
                                                              data.taxPercentageValue !==
                                                              null
                                                                ? data.taxPercentageValue
                                                                : data.taxPercentageName !==
                                                                  null
                                                                ? data.taxPercentageName
                                                                : 0,
                                                            serialMeasuringId:
                                                              data.serialMeasuringId,
                                                            serialMeasuringName:
                                                              data.serialMeasuringName,
                                                            image: data.image,
                                                            itemCodeValue:
                                                              data.itemCode,

                                                            ramId: data.ramId,
                                                            ramName:
                                                              data.ramName,
                                                            salesPriceValue:
                                                              data.salesPriceValue &&
                                                              parseFloat(
                                                                data.salesPriceValue
                                                              ).toFixed(2),
                                                            purchasePriceValue:
                                                              data.purchasePriceValue &&
                                                              parseFloat(
                                                                data.purchasePriceValue
                                                              ).toFixed(2),
                                                            discountPrice:
                                                              !isUndefined(
                                                                data.discountPrice
                                                              )
                                                                ? data.discountPrice
                                                                : 0,
                                                            discountPercentage:
                                                              !isUndefined(
                                                                data.discountPercentage
                                                              )
                                                                ? data.discountPercentage
                                                                : 0,
                                                            taxPercentage:
                                                              data.taxPercentage,
                                                            taxValue:
                                                              taxPriceData,
                                                            totalAmount:
                                                              totalPrice &&
                                                              parseFloat(
                                                                totalPrice
                                                              ).toFixed(2),
                                                            quantityCount:
                                                              data.quantityCount
                                                                ? data.quantityCount
                                                                : 1,
                                                            categoryIdValue:
                                                              data.categoryId,
                                                            hsnCode:
                                                              data.hsnCode,
                                                            descriptionValue:
                                                              data.description,
                                                            isProduct:
                                                              data.isProduct,
                                                            isService:
                                                              data.isService,
                                                            measuringId:
                                                              data.measuringId,
                                                            description:
                                                              data.description,
                                                            serialDetails:
                                                              data.serialDetails,
                                                            updatedAt:
                                                              data.updatedAt,
                                                            status: data.status,
                                                          };
                                                        }
                                                      )
                                                    : [];
                                                const filteredData =
                                                  Object.values(
                                                    itemSelectedArrays.reduce(
                                                      (acc, item) => {
                                                        if (
                                                          !acc[item._id] ||
                                                          acc[item._id]
                                                            .quantityCount <
                                                            item.quantityCount
                                                        ) {
                                                          acc[item._id] = item;
                                                        }
                                                        return acc;
                                                      },
                                                      {}
                                                    )
                                                  );
                                                setItemSelectedRows(
                                                  filteredData
                                                );

                                                setPageRender(!pageRender);
                                              }
                                            }}
                                            className="pl-3 pr-3 p-1 rounded-md bg-[#488dff] text-[#ffffff]"
                                          >
                                            <h1 className="text-[15px] purchase-label font-semibold">
                                              +
                                            </h1>
                                          </p>
                                        </div>
                                      </div>
                                      <div
                                        onClick={() => {
                                          setExpandable(true);
                                          setBatchDetailsArray(
                                            data.batchDetails
                                          );
                                        }}
                                        className="w-[55%] ml-2 border text-[#1677ff] border-blue-400 text-center  rounded-md pl-8 pr-8 p-2 cursor-pointer"
                                      >
                                        Show Batches{" "}
                                        <DownOutlined className="ml-1" />
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="w-[100%] flex justify-between border border-1 text-center rounded-md p-1 cursor-pointer">
                                      <div className="flex">
                                        <p
                                          className="pl-3 pr-3 p-1 rounded-md bg-[#488dff] text-[#ffffff]"
                                          onClick={() => {
                                            if (data.serialDetails.length > 0) {
                                              setSerialModal(true);
                                              setSerialDetailsArray(data);
                                            } else {
                                              data.quantityCount = parseInt(
                                                data.quantityCount - 1
                                              );
                                              let newSelecteds = [];

                                              newSelecteds =
                                                data.quantityCount < 1
                                                  ? itemSelectedRows.filter(
                                                      (item) =>
                                                        item._id !== data._id
                                                    )
                                                  : data.quantityCount >= 1 &&
                                                    newSelecteds.concat(
                                                      itemSelectedRows,
                                                      data
                                                    );

                                              const itemSelectedFilteredRows =
                                                newSelecteds &&
                                                newSelecteds.length > 0
                                                  ? newSelecteds.filter(
                                                      (data) =>
                                                        !isEmpty(data.itemName)
                                                    )
                                                  : [];

                                              const itemSelectedArrays =
                                                newSelecteds &&
                                                itemSelectedFilteredRows &&
                                                itemSelectedFilteredRows.length >
                                                  0
                                                  ? itemSelectedFilteredRows.map(
                                                      (data, index) => {
                                                        const discountedPrice =
                                                          data.quantityCount &&
                                                          data.salesPrice &&
                                                          data.isWithTax ===
                                                            true
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.salesPriceValue
                                                              )
                                                            : !isUndefined(
                                                                data.quantityCount
                                                              ) &&
                                                              data.salesPrice &&
                                                              (data.isWithoutTax ===
                                                                "" ||
                                                                data.isWithoutTax ===
                                                                  true)
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.salesPrice
                                                              )
                                                            : isUndefined(
                                                                data.quantityCount
                                                              ) &&
                                                              data.salesPrice !==
                                                                0
                                                            ? data.salesPrice
                                                            : 0;
                                                        const discountPriceValue =
                                                          data.discountPrice !==
                                                          ""
                                                            ? Number(
                                                                data.discountPrice
                                                              )
                                                            : 0;
                                                        const totalPriceData =
                                                          data.discountPrice !==
                                                            "" &&
                                                          data.discountPrice > 0
                                                            ? parseFloat(
                                                                discountedPrice -
                                                                  discountPriceValue
                                                              )
                                                            : discountedPrice;
                                                        const taxPercentValues =
                                                          parseFloat(
                                                            data.taxPercentageName
                                                          );
                                                        const taxPercentNameValues =
                                                          parseFloat(
                                                            data.taxPercentageValue
                                                          );
                                                        const taxItemValue =
                                                          data.taxPercentageName
                                                            ? parseFloat(
                                                                totalPriceData *
                                                                  taxPercentValues
                                                              )
                                                            : parseFloat(
                                                                totalPriceData *
                                                                  taxPercentNameValues
                                                              );
                                                        const gstInclusion =
                                                          data.taxPercentageValue
                                                            ? Number(100) +
                                                              Number(
                                                                data.taxPercentageValue
                                                              )
                                                            : Number(100) +
                                                              Number(
                                                                data.taxPercentageName
                                                              );

                                                        const taxPriceData =
                                                          data.salesPrice == 0
                                                            ? 0
                                                            : (data &&
                                                                data.taxPercentageName ===
                                                                  "Exempted") ||
                                                              (data &&
                                                                data.taxPercentageName ===
                                                                  "None")
                                                            ? 0
                                                            : data.taxPercentageName !==
                                                                undefined &&
                                                              (data.isWithoutTax ==
                                                                "" ||
                                                                data.isWithoutTax ==
                                                                  true)
                                                            ? parseFloat(
                                                                taxItemValue /
                                                                  100
                                                              )
                                                            : data.taxPercentageName !==
                                                                undefined &&
                                                              data.isWithTax ==
                                                                true
                                                            ? Number(
                                                                taxItemValue
                                                              ) /
                                                              Number(
                                                                gstInclusion
                                                              ).toFixed(2)
                                                            : 0;
                                                        const salesPrice =
                                                          data.isWithTax == true
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.salesPriceValue -
                                                                  taxPriceData
                                                              )
                                                            : data.isWithoutTax ==
                                                              true
                                                            ? data.salesPrice
                                                            : data.salesPrice;
                                                        const totalSetAmountData =
                                                          taxPriceData !==
                                                            undefined &&
                                                          data.isWithoutTax ==
                                                            true
                                                            ? parseFloat(
                                                                totalPriceData +
                                                                  taxPriceData
                                                              )
                                                            : data.isWithTax ==
                                                                true &&
                                                              taxPriceData !==
                                                                undefined &&
                                                              data.discountPrice >
                                                                0
                                                            ? Number(
                                                                totalPriceData
                                                              )
                                                            : data.isWithTax ==
                                                                true &&
                                                              taxPriceData !==
                                                                undefined
                                                            ? Number(
                                                                salesPrice
                                                              ) +
                                                              Number(
                                                                taxPriceData
                                                              )
                                                            : totalPriceData;
                                                        const totalPrice =
                                                          totalSetAmountData;

                                                        return {
                                                          index: index + 1,
                                                          itemName:
                                                            data.itemName,
                                                          itemNameValue:
                                                            data.itemName,
                                                          itemChecked:
                                                            data.quantityCount <
                                                            1
                                                              ? false
                                                              : true,
                                                          _id: data._id,
                                                          itemCode:
                                                            data.itemCode
                                                              ? data.itemCode
                                                              : "--",
                                                          itemDescription:
                                                            data.itemDescription,
                                                          salesPrice:
                                                            data.salesPrice
                                                              ? salesPrice
                                                              : "",
                                                          purchasePrice:
                                                            data.purchasePrice
                                                              ? parseFloat(
                                                                  data.purchasePrice
                                                                ).toFixed(2)
                                                              : 0,
                                                          isWithTax:
                                                            data.isWithTax
                                                              ? data.isWithTax
                                                              : "",
                                                          isWithoutTax:
                                                            data.isWithoutTax
                                                              ? data.isWithoutTax
                                                              : "",
                                                          stockQTY:
                                                            data.noofStock
                                                              ? data.noofStock
                                                              : "--",
                                                          batchDetails:
                                                            data.batchDetails,
                                                          createdAt:
                                                            data.createdAt,
                                                          createdBy:
                                                            data.createdBy,
                                                          customFields:
                                                            data.customFields,
                                                          categoryId:
                                                            data.categoryId,
                                                          categoryName:
                                                            data.categoryName,
                                                          categoryNameValue:
                                                            data.categoryName,
                                                          taxPercentageId:
                                                            data.taxPercentageId !==
                                                            null
                                                              ? data.taxPercentageId
                                                              : "66f68f17cf8942d1531c55f4",
                                                          taxPercentageName:
                                                            data.taxPercentageName !==
                                                            null
                                                              ? data.taxPercentageName
                                                              : "0%",
                                                          taxPercentageValue:
                                                            data.taxPercentageValue,
                                                          serialMeasuringId:
                                                            data.serialMeasuringId,
                                                          serialMeasuringName:
                                                            data.serialMeasuringName,
                                                          image: data.image,
                                                          itemCodeValue:
                                                            data.itemCode,
                                                          salesPriceValue:
                                                            data.salesPriceValue &&
                                                            parseFloat(
                                                              data.salesPriceValue
                                                            ).toFixed(2),
                                                          purchasePriceValue:
                                                            data.purchasePriceValue &&
                                                            parseFloat(
                                                              data.purchasePriceValue
                                                            ).toFixed(2),
                                                          discountPrice:
                                                            !isUndefined(
                                                              data.discountPrice
                                                            )
                                                              ? data.discountPrice
                                                              : 0,
                                                          discountPercentage:
                                                            !isUndefined(
                                                              data.discountPercentage
                                                            )
                                                              ? data.discountPercentage
                                                              : 0,
                                                          taxPercentage:
                                                            data.taxPercentage,
                                                          itemId: data._id,
                                                          taxValue:
                                                            taxPriceData,
                                                          totalAmount:
                                                            totalPrice &&
                                                            parseFloat(
                                                              totalPrice
                                                            ).toFixed(2),
                                                          quantityCount:
                                                            data.quantityCount
                                                              ? data.quantityCount
                                                              : 1,
                                                          categoryIdValue:
                                                            data.categoryId,
                                                          hsnCode: data.hsnCode,
                                                          descriptionValue:
                                                            data.description,
                                                          isProduct:
                                                            data.isProduct,
                                                          isService:
                                                            data.isService,
                                                          measuringId:
                                                            data.measuringId,
                                                          description:
                                                            data.description,
                                                          serialDetails:
                                                            data.serialDetails,
                                                          updatedAt:
                                                            data.updatedAt,
                                                          status: data.status,
                                                        };
                                                      }
                                                    )
                                                  : [];

                                              const filteredData =
                                                Object.values(
                                                  itemSelectedArrays.reduce(
                                                    (acc, item) => {
                                                      if (
                                                        !acc[item._id] ||
                                                        acc[item._id]
                                                          .quantityCount >
                                                          item.quantityCount
                                                      ) {
                                                        acc[item._id] = item;
                                                      }
                                                      return acc;
                                                    },
                                                    {}
                                                  )
                                                );
                                              setItemSelectedRows(filteredData);
                                              setPageRender(!pageRender);
                                            }
                                          }}
                                        >
                                          <h1 className="text-[15px] purchase-label font-semibold">
                                            -
                                          </h1>
                                        </p>
                                        <h1 className="text-[14px] font-semibold purchase-label pt-1 pr-3 pl-3">
                                          {data.quantityCount !== "" ||
                                          data.quantityCount > 0
                                            ? data.quantityCount
                                            : 0}
                                        </h1>
                                        <p
                                          onClick={() => {
                                            if (data.serialDetails.length > 0) {
                                              setSerialModal(true);
                                              setSerialDetailsArray(data);
                                            } else {
                                              data.quantityCount = parseInt(
                                                data.quantityCount + 1
                                              );

                                              let newSelecteds = [];
                                              if (data.quantityCount >= 1) {
                                                newSelecteds =
                                                  data.quantityCount >= 1 &&
                                                  newSelecteds.concat(
                                                    itemSelectedRows,
                                                    data
                                                  );
                                                const itemSelectedFilteredRows =
                                                  newSelecteds &&
                                                  newSelecteds.length > 0
                                                    ? newSelecteds.filter(
                                                        (data) =>
                                                          !isEmpty(
                                                            data.itemName
                                                          )
                                                      )
                                                    : [];
                                                const itemSelectedArrays =
                                                  newSelecteds &&
                                                  itemSelectedFilteredRows &&
                                                  itemSelectedFilteredRows.length >
                                                    0
                                                    ? itemSelectedFilteredRows.map(
                                                        (data, index) => {
                                                          const discountedPrice =
                                                            data.quantityCount &&
                                                            data.salesPrice &&
                                                            data.isWithTax ===
                                                              true
                                                              ? parseFloat(
                                                                  data.quantityCount *
                                                                    data.salesPriceValue
                                                                )
                                                              : !isUndefined(
                                                                  data.quantityCount
                                                                ) &&
                                                                data.salesPrice &&
                                                                (data.isWithoutTax ===
                                                                  "" ||
                                                                  data.isWithoutTax ===
                                                                    true)
                                                              ? parseFloat(
                                                                  data.quantityCount *
                                                                    data.salesPrice
                                                                )
                                                              : isUndefined(
                                                                  data.quantityCount
                                                                ) &&
                                                                data.salesPrice !==
                                                                  0
                                                              ? data.salesPrice
                                                              : 0;
                                                          const discountPriceValue =
                                                            data.discountPrice !==
                                                            ""
                                                              ? Number(
                                                                  data.discountPrice
                                                                )
                                                              : 0;
                                                          const totalPriceData =
                                                            data.discountPrice !==
                                                              "" &&
                                                            data.discountPrice >
                                                              0
                                                              ? parseFloat(
                                                                  discountedPrice -
                                                                    discountPriceValue
                                                                )
                                                              : discountedPrice;
                                                          const taxPercentValues =
                                                            parseFloat(
                                                              data.taxPercentageName
                                                            );
                                                          const taxPercentNameValues =
                                                            parseFloat(
                                                              data.taxPercentageValue
                                                            );
                                                          console.log(
                                                            taxPercentNameValues,
                                                            "taxPercentNameValues"
                                                          );
                                                          console.log(
                                                            totalPriceData,
                                                            "totalPriceData"
                                                          );
                                                          const taxItemValue =
                                                            data.taxPercentageName
                                                              ? parseFloat(
                                                                  totalPriceData *
                                                                    taxPercentValues
                                                                )
                                                              : parseFloat(
                                                                  totalPriceData *
                                                                    taxPercentNameValues
                                                                );
                                                          // const taxItemNameValue =
                                                          //   parseFloat(
                                                          //     totalPriceData *
                                                          //       taxPercentNameValues
                                                          //   );
                                                          console.log(
                                                            taxItemValue,
                                                            "taxItemValue"
                                                          );
                                                          // const taxItemNameValue =
                                                          //   parseFloat(
                                                          //     totalPriceData *
                                                          //       taxPercentNameValues
                                                          //   );
                                                          const gstInclusion =
                                                            data.taxPercentageValue
                                                              ? Number(100) +
                                                                Number(
                                                                  data.taxPercentageValue
                                                                )
                                                              : Number(100) +
                                                                Number(
                                                                  data.taxPercentageName
                                                                );

                                                          const taxPriceData =
                                                            data.salesPrice == 0
                                                              ? 0
                                                              : (data &&
                                                                  data.taxPercentageName ===
                                                                    "Exempted") ||
                                                                (data &&
                                                                  data.taxPercentageName ===
                                                                    "None")
                                                              ? 0
                                                              : data.taxPercentageName !==
                                                                  undefined &&
                                                                (data.isWithoutTax ==
                                                                  "" ||
                                                                  data.isWithoutTax ==
                                                                    true)
                                                              ? parseFloat(
                                                                  taxItemValue /
                                                                    100
                                                                )
                                                              : data.taxPercentageName !==
                                                                  undefined &&
                                                                data.isWithTax ==
                                                                  true
                                                              ? Number(
                                                                  taxItemValue
                                                                ) /
                                                                Number(
                                                                  gstInclusion
                                                                ).toFixed(2)
                                                              : 0;
                                                          console.log(
                                                            taxPriceData,
                                                            "taxPriceData"
                                                          );
                                                          const salesPrice =
                                                            data.isWithTax ==
                                                            true
                                                              ? parseFloat(
                                                                  data.quantityCount *
                                                                    data.salesPriceValue -
                                                                    taxPriceData
                                                                )
                                                              : data.isWithoutTax ==
                                                                true
                                                              ? data.salesPrice
                                                              : data.salesPrice;
                                                          const totalSetAmountData =
                                                            taxPriceData !==
                                                              undefined &&
                                                            data.isWithoutTax ==
                                                              true
                                                              ? parseFloat(
                                                                  totalPriceData +
                                                                    taxPriceData
                                                                )
                                                              : data.isWithTax ==
                                                                  true &&
                                                                taxPriceData !==
                                                                  undefined &&
                                                                data.discountPrice >
                                                                  0
                                                              ? Number(
                                                                  totalPriceData
                                                                )
                                                              : data.isWithTax ==
                                                                  true &&
                                                                taxPriceData !==
                                                                  undefined
                                                              ? Number(
                                                                  salesPrice
                                                                ) +
                                                                Number(
                                                                  taxPriceData
                                                                )
                                                              : totalPriceData;
                                                          const totalPrice =
                                                            totalSetAmountData;
                                                          return {
                                                            index: index + 1,
                                                            itemName:
                                                              data.itemName,
                                                            itemNameValue:
                                                              data.itemName,
                                                            itemDescription:
                                                              data.itemDescription,
                                                            itemChecked:
                                                              data.quantityCount <
                                                              1
                                                                ? false
                                                                : true,
                                                            _id: data._id,
                                                            itemCode:
                                                              data.itemCode
                                                                ? data.itemCode
                                                                : "--",
                                                            salesPrice:
                                                              data.salesPrice
                                                                ? salesPrice
                                                                : "",
                                                            purchasePrice:
                                                              data.purchasePrice
                                                                ? parseFloat(
                                                                    data.purchasePrice
                                                                  ).toFixed(2)
                                                                : 0,
                                                            purchasePriceValue:
                                                              data.purchasePriceValue
                                                                ? parseFloat(
                                                                    data.purchasePriceValue
                                                                  ).toFixed(2)
                                                                : "",
                                                            isWithTax:
                                                              data.isWithTax
                                                                ? data.isWithTax
                                                                : "",
                                                            isWithoutTax:
                                                              data.isWithoutTax
                                                                ? data.isWithoutTax
                                                                : "",
                                                            stockQTY:
                                                              data.noofStock
                                                                ? data.noofStock
                                                                : "--",
                                                            batchDetails:
                                                              data.batchDetails,
                                                            createdAt:
                                                              data.createdAt,
                                                            createdBy:
                                                              data.createdBy,
                                                            customFields:
                                                              data.customFields,
                                                            itemId: data._id,
                                                            categoryId:
                                                              data.categoryId,
                                                            categoryName:
                                                              data.categoryName,
                                                            categoryNameValue:
                                                              data.categoryName,
                                                            taxPercentageId:
                                                              data.taxPercentageId !==
                                                              null
                                                                ? data.taxPercentageId
                                                                : "66f68f17cf8942d1531c55f4",
                                                            taxPercentageName:
                                                              data.taxPercentageName !==
                                                              null
                                                                ? data.taxPercentageName
                                                                : "0%",
                                                            taxPercentageValue:
                                                              data.taxPercentageValue,
                                                            serialMeasuringId:
                                                              data.serialMeasuringId,
                                                            serialMeasuringName:
                                                              data.serialMeasuringName,
                                                            image: data.image,
                                                            itemCodeValue:
                                                              data.itemCode,

                                                            ramId: data.ramId,
                                                            ramName:
                                                              data.ramName,
                                                            salesPriceValue:
                                                              data.salesPriceValue &&
                                                              parseFloat(
                                                                data.salesPriceValue
                                                              ).toFixed(2),
                                                            discountPrice:
                                                              !isUndefined(
                                                                data.discountPrice
                                                              )
                                                                ? data.discountPrice
                                                                : 0,
                                                            discountPercentage:
                                                              !isUndefined(
                                                                data.discountPercentage
                                                              )
                                                                ? data.discountPercentage
                                                                : 0,
                                                            taxPercentage:
                                                              data.taxPercentage,
                                                            taxValue:
                                                              taxPriceData,
                                                            totalAmount:
                                                              totalPrice &&
                                                              parseFloat(
                                                                totalPrice
                                                              ).toFixed(2),
                                                            quantityCount:
                                                              data.quantityCount
                                                                ? data.quantityCount
                                                                : 1,
                                                            categoryIdValue:
                                                              data.categoryId,
                                                            hsnCode:
                                                              data.hsnCode,
                                                            descriptionValue:
                                                              data.description,
                                                            isProduct:
                                                              data.isProduct,
                                                            isService:
                                                              data.isService,
                                                            measuringId:
                                                              data.measuringId,
                                                            description:
                                                              data.description,
                                                            serialDetails:
                                                              data.serialDetails,
                                                            updatedAt:
                                                              data.updatedAt,
                                                            status: data.status,
                                                          };
                                                        }
                                                      )
                                                    : [];
                                                const filteredData =
                                                  Object.values(
                                                    itemSelectedArrays.reduce(
                                                      (acc, item) => {
                                                        if (
                                                          !acc[item._id] ||
                                                          acc[item._id]
                                                            .quantityCount <
                                                            item.quantityCount
                                                        ) {
                                                          acc[item._id] = item;
                                                        }
                                                        return acc;
                                                      },
                                                      {}
                                                    )
                                                  );
                                                setItemSelectedRows(
                                                  filteredData
                                                );

                                                setPageRender(!pageRender);
                                              }
                                            }
                                          }}
                                          className="pl-3 pr-3 p-1 rounded-md bg-[#488dff] text-[#ffffff]"
                                        >
                                          <h1 className="text-[15px] purchase-label font-semibold">
                                            +
                                          </h1>
                                        </p>
                                      </div>

                                      {/* <div
                                    onClick={() => {
                                      if (data.itemName === "Country Eggs") {
                                        setQuantityCount(true);
                                      } else {
                                        setQuantityShow(true);
                                      }
                                    }}
                                    className="w-[100%] border-none bg-[#daedf3] text-[#1677ff]  text-center  rounded-md pl-8 pr-8 p-2 cursor-pointer"
                                  >
                                    <PlusOutlined className="mr-1" /> Add
                                  </div> */}
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr className="text-center" key={0}>
                            <td colSpan={7}>No data found</td>
                          </tr>
                        )}
                      </>
                    )}
                  </tbody>
                </table>
              </Col>
            </Row>
          </Col>

          <Divider
            style={{
              width: "104.5%",
              marginLeft: "-24px",
            }}
          />
        </Modal>

        {/* Add Serial Numbers Modal */}
        <Modal
          open={quantityShow}
          title="Add Serial Numbers"
          onOk={() => setQuantityShow(false)}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          onCancel={() => setQuantityShow(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{
              borderWidth: "0.2px",
              width: "110%",
              marginLeft: "-24px",
              marginTop: "-6px",
            }}
          />
          <Col span={24}>
            <Row>
              <Col span={24} className="pr-4 mb-2">
                <Typography className="purchase-label mb-2">
                  Item Name
                </Typography>
                <Typography className="purchase-label font-semibold text-[14px] mb-1">
                  Crab
                </Typography>
              </Col>
              <Col span={12} className="pr-4 mb-2">
                <Typography className="purchase-label mb-1">
                  {" "}
                  Quantity
                </Typography>

                <Input
                  name="serialOpenStock"
                  value={serialOpenStock}
                  onChange={(e) => setSerialOpenStock(e.target.value)}
                  suffix={
                    <div className="bg-[#e9e9e9] h-[38px] mr-[-8px] pr-[6px] pl-[6px]">
                      {" "}
                      <h1 className="h-[20px] mt-[6px]">PCS</h1>
                    </div>
                  }
                  type="text"
                  className="p-2"
                  placeholder=""
                />
              </Col>

              <Col span={24} className="pr-4 mb-2">
                <div>
                  <table className="table-purchase-serial table-responsive">
                    <thead>
                      <tr className="table-row">
                        <th className="table-head">IMEI/Serial No</th>
                        <th className="table-head">Date Created</th>
                        <th className="table-head"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {serialData.map((data, index) => {
                        return (
                          <tr key={index} className="">
                            <td className="table-data flex justify-between">
                              <Input
                                name="serialNo"
                                value={data.fieldName}
                                placeholder="Enter Custom Field name"
                                onChange={(e) =>
                                  handleSerialDataChange(e, "serialNo", index)
                                }
                              />
                            </td>
                            <td className="table-data">
                              {moment().format("Do MMM YYYY")}{" "}
                            </td>
                            <td className="table-data">
                              {" "}
                              <DeleteOutlined
                                onClick={() => removeSerialData(index)}
                                type="primary"
                                className="ml-3 p-2 cursor-pointer"
                                size={"large"}
                              />{" "}
                            </td>
                          </tr>
                        );
                      })}

                      <tr>
                        <td className="table-data">
                          <div
                            onClick={() => addSerialData()}
                            className="cursor-pointer text-[#1677ff]"
                          >
                            <PlusOutlined className="mr-2" />
                            Add New Serial No
                          </div>
                        </td>
                        <td className="table-data" colSpan={2}>
                          <div className="flex">
                            <BiQrScan className="mr-2 mt-1" />
                            <p>Scan Serial No</p>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Col>
            </Row>
          </Col>

          <Divider
            style={{
              borderWidth: "0.2px",
              marginTop: "-8px",
              width: "110%",
              marginLeft: "-24px",
            }}
          />
        </Modal>
        <Modal
          open={serialModal}
          title=""
          onOk={() => setSerialModal(false)}
          closeIcon
          maskClosable={false}
          cancelText={"Close"}
          okText={"Save"}
          width={"800px"}
          className="mt-[-20px]"
          onCancel={() => setSerialModal(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Col span={24}>
            <div className="font-label font-semibold text-[16px]">
              <h1>Serial Details</h1>
            </div>
          </Col>
          <Divider
            style={{
              borderWidth: "0.2px",
              width: "106.5%",
              marginLeft: "-24px",
              marginTop: "6px",
            }}
          />
          <Col
            md={24}
            xl={24}
            xxl={24}
            lg={24}
            sm={24}
            xs={24}
            className="border border-b-1 border-t-0 border-x-0 pb-4"
          >
            <Row>
              <Col
                md={12}
                xl={12}
                xxl={12}
                lg={12}
                sm={24}
                xs={24}
                className="pr-3"
              >
                <Typography className="input-label text-[14px]">
                  Item Name
                </Typography>
                <h1 className="font-label text-[14px]">
                  {serialDetailsArray && serialDetailsArray.itemName
                    ? serialDetailsArray.itemName
                    : ""}
                </h1>
              </Col>
              <Col
                md={12}
                xl={12}
                xxl={12}
                lg={12}
                sm={24}
                xs={24}
                className="pr-3"
              >
                <Typography className="input-label text-[14px]">
                  Sales Price
                </Typography>
                <h1 className="font-label text-[14px]">
                  {serialDetailsArray && serialDetailsArray.salesPrice
                    ? serialDetailsArray.salesPrice
                    : ""}
                </h1>
              </Col>
            </Row>
          </Col>
          <Col span={24}>
            <Row className="mb-8 mt-[40px]">
              <table className="table-sales-batch-serial border-1 table-responsive">
                <thead>
                  <tr>
                    <th className="font-semibold text-[14px] table-sales-batch-head uppercase text-[12px] font-medium">
                      Select Serial No
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {selectedSerialArray !== undefined &&
                  selectedSerialArray.serialDetails.length > 0 ? (
                    selectedSerialArray.serialDetails
                      .filter(
                        (serialDetail) =>
                          serialDetail &&
                          serialDetail.serialStatus !== "sold" &&
                          serialDetail.serialNo !== ""
                      )
                      .map((data, index) => {
                        return (
                          <tr key={index} className="table-purchase-row">
                            <td className="table-sales-batch-data">
                              <div className="flex justify-between">
                                {data.serialNo}
                                <Checkbox
                                  key={data._id}
                                  // value={data.isChecked}
                                  checked={data.isChecked}
                                  onChange={() =>
                                    handleSerialCheckboxChange(
                                      serialDetailsArray.index,
                                      index
                                    )
                                  }
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })
                  ) : (
                    <tr className="text-center" key={0}>
                      <td colSpan={7}>No data found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </Row>
          </Col>

          <Divider
            style={{
              borderWidth: "0.2px",
              marginTop: "-6px",
              width: "106.5%",
              marginLeft: "-24px",
            }}
          />
        </Modal>
        <Modal
          open={expandable}
          title=""
          onOk={() => setExpandable(false)}
          closeIcon
          maskClosable={false}
          cancelText={"Close"}
          // okText={"Save"}
          width={"800px"}
          onCancel={() => setExpandable(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              {/* <OkBtn /> */}
            </>
          )}
        >
          <Col span={24}>
            <div className="font-label font-semibold text-[16px]">
              <h1>Batches</h1>
            </div>
          </Col>
          <Divider
            style={{
              borderWidth: "0.2px",
              width: "106.5%",
              marginLeft: "-24px",
              marginTop: "6px",
            }}
          />
          <Col span={24}>
            <Row className="mb-4 mt-[-3px]">
              <table className="table-sales-batch-serial border-1 table-responsive">
                <thead>
                  <tr>
                    <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                      Batch No
                    </th>
                    <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                      Measuring Unit
                    </th>
                    <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                      Opening Stocks
                    </th>
                    <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                      As Of Date
                    </th>
                    <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                      Expiry Date
                    </th>
                    <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                      Mfg Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {batchDetailsArray && batchDetailsArray.length > 0 ? (
                    batchDetailsArray.map((data, index) => {
                      return (
                        <tr key={index} className="table-purchase-row">
                          <td className="table-sales-batch-data">
                            {data.batchNo}
                          </td>
                          <td className="table-sales-batch-data">
                            {data.batchMeasuringUnitName}
                          </td>
                          <td className="table-sales-batch-data">
                            {data.batchOpeningStock}
                          </td>
                          <td className="table-sales-batch-data">
                            {data.batchasofDate
                              ? moment(data.batchasofDate).format("DD-MM-YYYY")
                              : ""}
                          </td>
                          <td className="table-sales-batch-data">
                            {data.batchExpDate
                              ? moment(data.batchExpDate).format("DD-MM-YYYY")
                              : ""}
                          </td>
                          <td className="table-sales-batch-data">
                            {data.batchMfgDate
                              ? moment(data.batchMfgDate).format("DD-MM-YYYY")
                              : ""}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr className="text-center" key={0}>
                      <td colSpan={7}>No data found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </Row>
          </Col>

          <Divider
            style={{
              borderWidth: "0.2px",
              marginTop: "-6px",
              width: "106.5%",
              marginLeft: "-24px",
            }}
          />
        </Modal>
        <Modal
          open={pageRouting}
          onOk={() => {
            setPageRouting(false);

            history.push("/sales-invoice");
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
            <h1 className="purchase-label text-center text-[18px] font-bold">
              Are you sure you want to leave this page?
            </h1>
            <p className="purchase-label text-center text-[14px] mt-2">
              All unsaved changes will be lost!
            </p>
          </div>
        </Modal>

        <CreateItems
          modalOpen={createItemModal}
          modalClose={handleClose}
          itemCreated={handleItemCreate}
        />
      </Row>

      {/* New category modal */}
      <Modal
        open={itemCategoryModal}
        title={"Create Category"}
        onOk={() => {
          createCategory();
        }}
        closeIcon
        maskClosable={false}
        okText={"Save"}
        okButtonProps={{
          disabled: isCategoryButtonDisabled ? true : false,
        }}
        width={450}
        onCancel={() => setItemCategoryModal(false)}
        footer={(_, { OkBtn, CancelBtn }) => (
          <>
            <CancelBtn />
            <OkBtn />
          </>
        )}
      >
        <Divider
          style={{
            borderWidth: "0.2px",
            marginTop: "1px",
            width: "112%",
            marginLeft: "-24px",
          }}
        />
        <Col span={24} className="mt-[-5px]">
          <Typography
            className="uppercase mb-1"
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
          >
            Category Name
          </Typography>
          <Input
            name="categoryName"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder="Enter Category Name"
            className="p-2"
          />
          <p className="text-start text-[red] mt-2 mb-3">
            {categoryValidations && isEmpty(categoryName)
              ? "The category name field is required"
              : ""}
            {/* {simpleValidator.current.message(
                "categoryName",
                categoryName,
                "required"
              )} */}
          </p>
        </Col>
        {categoryAdditionalFields ? (
          <>
            {" "}
            <Col span={24} className="flex justify-end">
              <div
                style={{
                  fontFamily: "Poppins",
                }}
                onClick={() => setCategoryAdditionalFields(false)}
                className="cursor-pointer text-[#d54041] text-[13px]"
              >
                Remove
              </div>
            </Col>
            <Col span={24}>
              <Typography
                className="uppercase mb-1"
                style={{
                  fontFamily: "Poppins",
                  fontSize: "12px",
                }}
              >
                Short Code
              </Typography>
              <Input
                name="shortCode"
                value={shortCode}
                onChange={(e) => setShortCode(e.target.value)}
                placeholder="Enter Short Code"
                className="p-2"
              />
            </Col>
            <Col span={24} className="mb-[50px] mt-2">
              <Typography
                className="uppercase mb-1"
                style={{
                  fontFamily: "Poppins",
                  fontSize: "12px",
                }}
              >
                Description
              </Typography>
              <Input.TextArea
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter Description"
                className="p-3"
              />
            </Col>
          </>
        ) : (
          <div
            style={{
              fontFamily: "Poppins",
            }}
            onClick={() => setCategoryAdditionalFields(true)}
            className="cursor-pointer flex text-[#4096ff] mt-2 text-[13px] mb-4"
          >
            <PlusOutlined className="mr-2" /> Additonal Fields
          </div>
        )}
      </Modal>
      <Modal
        open={bankOpen}
        title={<span className="font-label">Select Bank Account</span>}
        onOk={() => {
          setBankOpen(false);
          if (bankDetails.value) {
            toast.success("Bank Account selected successfully");
          }
          setBankSelected(true);
        }}
        closeIcon
        maskClosable={false}
        okText={"Done"}
        width={media === "xxl" ? 750 : 600}
        className="mt-[-70px]"
        onCancel={() => setBankOpen(false)}
        footer={(_, { OkBtn, CancelBtn }) => (
          <>
            <CancelBtn />
            <OkBtn />
          </>
        )}
      >
        <Divider
          style={{
            borderWidth: "0.2px",
            marginTop: "2px",
            width: "108.5%",
            marginLeft: "-24px",
          }}
        />
        <Col span={24} className="mt-[-8px] sales-party-account-main">
          <>
            {party_account_list && party_account_list.length > 0 ? (
              partyBankAccountOptions.map((data, index) => {
                // const address =
                //   data.address1 +
                //   " " +
                //   data.city +
                //   ", " +
                //   data.stateName +
                //   ", " +
                //   data.pincode;

                return (
                  <Row
                    key={index}
                    style={{
                      borderBottomWidth: "0.1px",
                      width: "108.5%",
                      // marginLeft: "-24px",
                    }}
                    className="text-[12px] font-semobild p-2"
                  >
                    <Col span={16} className="pl-2 font-label">
                      {data.label ? data.label : ""}
                    </Col>
                    <Col span={5}></Col>
                    <Col span={2}>
                      <Radio
                        onClick={() => {
                          // setBankId(data.value);
                          setBankDetails({
                            accountName: data.accountName,
                            openingBalance: data.openingBalance,
                            asOfDate: data.asOfDate,
                            accountNumber: data.accountNumber,
                            bankName: data.bankName,
                            bankBranch: data.bankBranch,
                            ifscCode: data.ifscCode,
                            accountHolderName: data.accountHolderName,
                            upiId: data.upiId,
                            label:
                              data.accountNumber == "" &&
                              !isEmpty(data.accountName) ? (
                                <h1 className="text-[12px] text-[#4096ffba]">
                                  {data.accountName}
                                </h1>
                              ) : !isEmpty(data.accountNumber) &&
                                !isEmpty(data.accountName) ? (
                                <>
                                  <h1 className="text-[12px]">
                                    {data.accountName}
                                  </h1>
                                  <p className="text-[12px] text-[#4096ffba] mt-[-7px]">
                                    {data.accountNumber}
                                  </p>
                                </>
                              ) : (
                                ""
                              ),
                            value: data.value,
                          });
                        }}
                        // disabled={
                        //   bankDetails && bankDetails.value !== data.value
                        //     ? true
                        //     : false
                        // }
                        checked={
                          bankDetails && bankDetails.value == data.value
                            ? true
                            : false
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            // setBankId(data.value);
                            setBankDetails({
                              accountName: data.accountName,
                              openingBalance: data.openingBalance,
                              asOfDate: data.asOfDate,
                              accountNumber: data.accountNumber,
                              bankName: data.bankName,
                              bankBranch: data.bankBranch,
                              ifscCode: data.ifscCode,
                              accountHolderName: data.accountHolderName,
                              upiId: data.upiId,
                              label:
                                data.accountNumber == "" &&
                                !isEmpty(data.accountName) ? (
                                  <h1 className="text-[12px] text-[#4096ffba]">
                                    {data.accountName}
                                  </h1>
                                ) : !isEmpty(data.accountNumber) &&
                                  !isEmpty(data.accountName) ? (
                                  <>
                                    <h1 className="text-[12px]">
                                      {data.accountName}
                                    </h1>
                                    <p className="text-[12px] text-[#4096ffba] mt-[-7px]">
                                      {data.accountNumber}
                                    </p>
                                  </>
                                ) : (
                                  ""
                                ),
                              value: data.value,
                            });
                          }
                        }}
                      />
                    </Col>
                  </Row>
                );
              })
            ) : (
              <Row className="flex justify-center font-label w-[100%]">
                No data found
              </Row>
            )}
          </>
        </Col>
        <Divider
          style={{
            borderWidth: "0.2px",
            marginBottom: "2px",
            width: "108.5%",
            marginLeft: "-24px",
          }}
        />
      </Modal>
      {/* <Prompt
        when={!isEmpty(salesData) || !isEmpty(totalSectionData)}
        message="Are you sure you want to leave?"
      /> */}
      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
    </React.Fragment>
  );
};

CreateSalesInvoice.propTypes = {
  onSignin: PropTypes.any,
  location: PropTypes.any,
  recordsMetaData: PropTypes.any,
};

export default CreateSalesInvoice;
