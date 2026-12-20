// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {ECDSA} from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import {EIP712} from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import {ERC1155} from "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import {ERC1155Pausable} from "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Pausable.sol";
import {ERC1155Supply} from "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Supply.sol";

contract StockenizeTokens is ERC1155Pausable, ERC1155Supply, AccessControl, EIP712 {
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");
    bytes32 private constant ALLOCATION_TYPEHASH = keccak256(
        "Allocation(bytes16 orderId,address investor,uint256 instrument,uint256 quantity,uint256 deadline)"
    );
    uint256 public constant UNITS_PER_TOKEN = 1_000_000;
    uint256 public constant ISSUANCE_VERSION = 2;

    mapping(uint256 instrument => bool registered) public instruments;
    mapping(bytes16 orderId => uint256 blockNumber) public allocationBlock;

    event InstrumentRegistered(uint256 indexed instrument, string symbol);
    event Allocated(bytes16 indexed orderId, address indexed investor, uint256 indexed instrument, uint256 quantity);

    error InvalidConfiguration();
    error InvalidInstrument();
    error InstrumentAlreadyRegistered();
    error InvalidAllocation();
    error AllocationExpired();
    error AlreadyAllocated();
    error InvalidIssuer();
    error NonTransferable();

    constructor(address admin, address issuer) ERC1155("") EIP712("Stockenize", "1") {
        if ((block.chainid != 11155111 && block.chainid != 31337) ||
            admin == address(0) || issuer == address(0) || admin == issuer) revert InvalidConfiguration();
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(PAUSER_ROLE, admin);
        _grantRole(ISSUER_ROLE, issuer);
    }

    function registerInstrument(string calldata symbol) external onlyRole(DEFAULT_ADMIN_ROLE) returns (uint256 id) {
        bytes memory ticker = bytes(symbol);
        if (ticker.length == 0 || ticker.length > 12) revert InvalidInstrument();
        for (uint256 i = 0; i < ticker.length; i++) {
            bytes1 c = ticker[i];
            if (!(c >= 0x41 && c <= 0x5a) && !(c >= 0x30 && c <= 0x39)) revert InvalidInstrument();
        }
        id = uint256(keccak256(ticker));
        if (instruments[id]) revert InstrumentAlreadyRegistered();
        instruments[id] = true;
        emit InstrumentRegistered(id, symbol);
    }

    function redeem(bytes16 orderId, uint256 instrument, uint256 quantity, uint256 deadline, bytes calldata signature)
        external
    {
        if (orderId == bytes16(0) || quantity == 0 || !instruments[instrument]) revert InvalidAllocation();
        if (block.timestamp > deadline) revert AllocationExpired();
        if (allocationBlock[orderId] != 0) revert AlreadyAllocated();
        bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
            ALLOCATION_TYPEHASH, orderId, msg.sender, instrument, quantity, deadline
        )));
        if (!hasRole(ISSUER_ROLE, ECDSA.recover(digest, signature))) revert InvalidIssuer();
        _allocate(orderId, msg.sender, instrument, quantity, deadline);
    }

    function allocate(bytes16 orderId, address investor, uint256 instrument, uint256 quantity, uint256 deadline)
        external onlyRole(ISSUER_ROLE)
    {
        _allocate(orderId, investor, instrument, quantity, deadline);
    }

    function _allocate(bytes16 orderId, address investor, uint256 instrument, uint256 quantity, uint256 deadline) private {
        if (orderId == bytes16(0) || investor == address(0) || quantity == 0 || !instruments[instrument]) revert InvalidAllocation();
        if (block.timestamp > deadline) revert AllocationExpired();
        if (allocationBlock[orderId] != 0) revert AlreadyAllocated();
        allocationBlock[orderId] = block.number;
        _mint(investor, instrument, quantity, "");
        emit Allocated(orderId, investor, instrument, quantity);
    }

    function pause() external onlyRole(PAUSER_ROLE) { _pause(); }
    function unpause() external onlyRole(PAUSER_ROLE) { _unpause(); }

    function _update(address from, address to, uint256[] memory ids, uint256[] memory values)
        internal override(ERC1155Pausable, ERC1155Supply)
    {
        if (from != address(0)) revert NonTransferable();
        super._update(from, to, ids, values);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC1155, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
