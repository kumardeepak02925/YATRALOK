// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";

contract DigitalID is ERC721 {
    uint256 public tokenCounter;

    // Mapping tokenId to hashed digital ID
    mapping(uint256 => bytes32) public digitalIDs;

    constructor() ERC721("DigitalID", "DID") {
        tokenCounter = 1; // Start from 1
    }

    function mintDigitalID(string memory phone, string memory aadhaar) public returns (uint256) {
        uint256 tokenId = tokenCounter;

        // Hash phone + aadhaar + tokenId
        bytes32 digitalIDHash = keccak256(abi.encodePacked(phone, aadhaar, tokenId));

        // Store the hashed digital ID
        digitalIDs[tokenId] = digitalIDHash;

        _mint(msg.sender, tokenId);
        tokenCounter += 1;
        return tokenId;
    }

    // Function to get Digital ID as string
    function getDigitalID(uint256 tokenId) public view returns (bytes32) {
        return digitalIDs[tokenId];
    }
}
