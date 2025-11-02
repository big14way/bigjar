// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title NFTDropper
 * @dev Simple ERC721 NFT minter for Base chain
 */
contract NFTDropper {
    string public name = "Base Builder NFT";
    string public symbol = "BBN";
    uint256 public nextTokenId = 1;
    uint256 public mintPrice = 0.001 ether;
    uint256 public maxSupply = 10000;

    address public owner;

    mapping(uint256 => address) public ownerOf;
    mapping(address => uint256) public balanceOf;
    mapping(uint256 => string) public tokenURI;

    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
    event Minted(address indexed to, uint256 indexed tokenId, uint256 timestamp);

    constructor() {
        owner = msg.sender;
    }

    // Mint a new NFT
    function mint() external payable returns (uint256) {
        require(msg.value >= mintPrice, "Insufficient payment");
        require(nextTokenId <= maxSupply, "Max supply reached");

        uint256 tokenId = nextTokenId;
        nextTokenId++;

        ownerOf[tokenId] = msg.sender;
        balanceOf[msg.sender]++;

        emit Transfer(address(0), msg.sender, tokenId);
        emit Minted(msg.sender, tokenId, block.timestamp);

        return tokenId;
    }

    // Mint multiple NFTs
    function mintMultiple(uint256 quantity) external payable returns (uint256[] memory) {
        require(quantity > 0 && quantity <= 10, "Invalid quantity");
        require(msg.value >= mintPrice * quantity, "Insufficient payment");
        require(nextTokenId + quantity - 1 <= maxSupply, "Exceeds max supply");

        uint256[] memory tokenIds = new uint256[](quantity);

        for (uint256 i = 0; i < quantity; i++) {
            uint256 tokenId = nextTokenId;
            nextTokenId++;

            ownerOf[tokenId] = msg.sender;
            balanceOf[msg.sender]++;
            tokenIds[i] = tokenId;

            emit Transfer(address(0), msg.sender, tokenId);
            emit Minted(msg.sender, tokenId, block.timestamp);
        }

        return tokenIds;
    }

    // Get total minted
    function totalMinted() external view returns (uint256) {
        return nextTokenId - 1;
    }

    // Transfer NFT
    function transfer(address to, uint256 tokenId) external {
        require(ownerOf[tokenId] == msg.sender, "Not token owner");
        require(to != address(0), "Invalid recipient");

        balanceOf[msg.sender]--;
        balanceOf[to]++;
        ownerOf[tokenId] = to;

        emit Transfer(msg.sender, to, tokenId);
    }

    // Owner can withdraw funds
    function withdraw() external {
        require(msg.sender == owner, "Only owner can withdraw");
        uint256 balance = address(this).balance;
        require(balance > 0, "No balance to withdraw");

        (bool success, ) = payable(owner).call{value: balance}("");
        require(success, "Withdrawal failed");
    }

    // Owner can update mint price
    function setMintPrice(uint256 newPrice) external {
        require(msg.sender == owner, "Only owner");
        mintPrice = newPrice;
    }

    // Check if an address owns a token
    function ownsToken(address user, uint256 tokenId) external view returns (bool) {
        return ownerOf[tokenId] == user;
    }
}
