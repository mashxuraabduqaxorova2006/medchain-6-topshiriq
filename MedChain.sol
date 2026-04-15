// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title MedChain - Bemorlar elektron tibbiy kartasi tizimi
 * @notice 6-topshiriq: Blockchain asosidagi poliklinika tizimi
 *
 * Imkoniyatlar:
 * 1. Bemor elektron tibbiy kartasini yaratish va blockchainда saqlash
 * 2. Faqat ruxsat berilgan shifokor bemor ma'lumotlarini o'qiydi
 * 3. Bemor kim ko'rishini o'zi belgilaydi (grant/revoke)
 * 4. Dori haqiqiyligini blockchain orqali tekshirish
 * 5. Yangi tashxis/davolanish qo'shish
 * 6. Kim, qachon, qanday ma'lumotga kirganini kuzatish (Audit Log)
 */

contract MedChain {

    // =============================================
    // STRUCTURES
    // =============================================

    struct MedicalRecord {
        uint256 id;
        string  diagnosis;       // Tashxis
        string  treatment;       // Davolanish
        string  prescription;    // Dori buyruqnomasi
        address addedBy;         // Kim qo'shdi (shifokor)
        uint256 timestamp;       // Qachon qo'shildi
    }

    struct Patient {
        bool    exists;
        string  name;
        uint256 birthYear;
        string  bloodType;
        address patientAddress;
        uint256 recordCount;
    }

    struct Drug {
        string  name;
        string  manufacturer;
        uint256 expiryDate;
        bool    isAuthentic;
        bool    exists;
    }

    // =============================================
    // STATE VARIABLES
    // =============================================

    address public admin;

    // Bemor ma'lumotlari
    mapping(address => Patient) public patients;
    mapping(address => MedicalRecord[]) private medicalRecords;

    // Ruxsat tizimi: patient => doctor => allowed
    mapping(address => mapping(address => bool)) public accessPermissions;

    // Ro'yxatdan o'tgan shifokorlar
    mapping(address => bool) public registeredDoctors;
    mapping(address => string) public doctorNames;

    // Dori autentifikatsiyasi: drugHash => Drug
    mapping(bytes32 => Drug) public drugs;

    // =============================================
    // EVENTS (Audit Log)
    // =============================================

    event PatientRegistered(address indexed patient, string name, uint256 timestamp);
    event DoctorRegistered(address indexed doctor, string name, uint256 timestamp);
    event AccessGranted(address indexed patient, address indexed doctor, uint256 timestamp);
    event AccessRevoked(address indexed patient, address indexed doctor, uint256 timestamp);
    event RecordAdded(address indexed patient, address indexed doctor, uint256 recordId, string diagnosis, uint256 timestamp);
    event RecordAccessed(address indexed patient, address indexed accessor, uint256 timestamp);
    event DrugRegistered(bytes32 indexed drugHash, string name, string manufacturer, uint256 timestamp);
    event DrugVerified(bytes32 indexed drugHash, address indexed verifier, bool isAuthentic, uint256 timestamp);

    // =============================================
    // MODIFIERS
    // =============================================

    modifier onlyAdmin() {
        require(msg.sender == admin, "Faqat admin!");
        _;
    }

    modifier onlyDoctor() {
        require(registeredDoctors[msg.sender], "Faqat ro'yxatdan o'tgan shifokor!");
        _;
    }

    modifier onlyPatient() {
        require(patients[msg.sender].exists, "Faqat ro'yxatdan o'tgan bemor!");
        _;
    }

    modifier hasAccess(address patientAddr) {
        require(
            msg.sender == patientAddr ||
            msg.sender == admin ||
            accessPermissions[patientAddr][msg.sender],
            "Ruxsat yo'q: Bemor sizga kirish huquqi bermagan!"
        );
        _;
    }

    // =============================================
    // CONSTRUCTOR
    // =============================================

    constructor() {
        admin = msg.sender;
    }

    // =============================================
    // FEATURE 1: Bemor Elektron Kartasini Yaratish
    // =============================================

    function registerPatient(
        string memory _name,
        uint256 _birthYear,
        string memory _bloodType
    ) public {
        require(!patients[msg.sender].exists, "Siz allaqachon ro'yxatdansiz!");

        patients[msg.sender] = Patient({
            exists: true,
            name: _name,
            birthYear: _birthYear,
            bloodType: _bloodType,
            patientAddress: msg.sender,
            recordCount: 0
        });

        emit PatientRegistered(msg.sender, _name, block.timestamp);
    }

    // Admin shifokor qo'shadi
    function registerDoctor(address _doctor, string memory _name) public onlyAdmin {
        registeredDoctors[_doctor] = true;
        doctorNames[_doctor] = _name;
        emit DoctorRegistered(_doctor, _name, block.timestamp);
    }

    // =============================================
    // FEATURE 2 & 3: Ruxsat Boshqaruvi (Bemor tomonidan)
    // =============================================

    function grantAccess(address _doctor) public onlyPatient {
        require(registeredDoctors[_doctor], "Bu adres shifokor emas!");
        require(!accessPermissions[msg.sender][_doctor], "Ruxsat allaqachon berilgan!");

        accessPermissions[msg.sender][_doctor] = true;
        emit AccessGranted(msg.sender, _doctor, block.timestamp);
    }

    function revokeAccess(address _doctor) public onlyPatient {
        require(accessPermissions[msg.sender][_doctor], "Bu shifokorga ruxsat berilmagan edi!");

        accessPermissions[msg.sender][_doctor] = false;
        emit AccessRevoked(msg.sender, _doctor, block.timestamp);
    }

    // =============================================
    // FEATURE 5: Yangi Tashxis / Davolanish Qo'shish
    // =============================================

    function addMedicalRecord(
        address _patient,
        string memory _diagnosis,
        string memory _treatment,
        string memory _prescription
    ) public onlyDoctor hasAccess(_patient) {
        require(patients[_patient].exists, "Bemor topilmadi!");

        uint256 newId = patients[_patient].recordCount;
        medicalRecords[_patient].push(MedicalRecord({
            id: newId,
            diagnosis: _diagnosis,
            treatment: _treatment,
            prescription: _prescription,
            addedBy: msg.sender,
            timestamp: block.timestamp
        }));

        patients[_patient].recordCount++;

        emit RecordAdded(_patient, msg.sender, newId, _diagnosis, block.timestamp);
    }

    // =============================================
    // FEATURE 2: Ma'lumotlarni O'qish (Ruxsat bilan)
    // =============================================

    function getMedicalRecords(address _patient)
        public
        hasAccess(_patient)
        returns (MedicalRecord[] memory)
    {
        // Audit log: kim, qachon kirdi
        emit RecordAccessed(_patient, msg.sender, block.timestamp);
        return medicalRecords[_patient];
    }

    function getPatientInfo(address _patient)
        public
        view
        hasAccess(_patient)
        returns (Patient memory)
    {
        return patients[_patient];
    }

    // =============================================
    // FEATURE 4: Dori Haqiqiyligini Tekshirish
    // =============================================

    function registerDrug(
        string memory _name,
        string memory _manufacturer,
        uint256 _expiryDate
    ) public onlyAdmin returns (bytes32) {
        bytes32 drugHash = keccak256(abi.encodePacked(_name, _manufacturer, _expiryDate));

        drugs[drugHash] = Drug({
            name: _name,
            manufacturer: _manufacturer,
            expiryDate: _expiryDate,
            isAuthentic: true,
            exists: true
        });

        emit DrugRegistered(drugHash, _name, _manufacturer, block.timestamp);
        return drugHash;
    }

    function verifyDrug(bytes32 _drugHash) public returns (bool) {
        bool authentic = drugs[_drugHash].exists && drugs[_drugHash].isAuthentic;
        emit DrugVerified(_drugHash, msg.sender, authentic, block.timestamp);
        return authentic;
    }

    function getDrugInfo(bytes32 _drugHash) public view returns (Drug memory) {
        require(drugs[_drugHash].exists, "Dori topilmadi!");
        return drugs[_drugHash];
    }

    // Helper: dori hash'ini hisoblash
    function computeDrugHash(
        string memory _name,
        string memory _manufacturer,
        uint256 _expiryDate
    ) public pure returns (bytes32) {
        return keccak256(abi.encodePacked(_name, _manufacturer, _expiryDate));
    }
}
