terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  required_version = ">= 1.6.0"
}

provider "aws" {
  region = var.aws_region
}

# ──────────────────────────────────────────────────
# Variables
# ──────────────────────────────────────────────────
variable "aws_region" {
  description = "AWS region to deploy into"
  type        = string
  default     = "us-east-1"
}

variable "key_pair_name" {
  description = "Name of existing EC2 key pair for SSH access"
  type        = string
}

variable "your_ip_cidr" {
  description = "Your public IP CIDR for SSH access restriction (e.g. 203.0.113.10/32)"
  type        = string
}

# ──────────────────────────────────────────────────
# Networking
# ──────────────────────────────────────────────────
resource "aws_vpc" "photoshare_vpc" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_support   = true
  enable_dns_hostnames = true
  tags = { Name = "photoshare-vpc" }
}

resource "aws_internet_gateway" "igw" {
  vpc_id = aws_vpc.photoshare_vpc.id
  tags   = { Name = "photoshare-igw" }
}

resource "aws_subnet" "public_subnet" {
  vpc_id                  = aws_vpc.photoshare_vpc.id
  cidr_block              = "10.0.1.0/24"
  availability_zone       = "${var.aws_region}a"
  map_public_ip_on_launch = true
  tags = { Name = "photoshare-public-subnet" }
}

resource "aws_route_table" "public_rt" {
  vpc_id = aws_vpc.photoshare_vpc.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.igw.id
  }
  tags = { Name = "photoshare-public-rt" }
}

resource "aws_route_table_association" "public_rta" {
  subnet_id      = aws_subnet.public_subnet.id
  route_table_id = aws_route_table.public_rt.id
}

# ──────────────────────────────────────────────────
# Security Group
# ──────────────────────────────────────────────────
resource "aws_security_group" "photoshare_sg" {
  name        = "photoshare-sg"
  description = "Allow HTTP, HTTPS, and restricted SSH"
  vpc_id      = aws_vpc.photoshare_vpc.id

  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "HTTPS"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "SSH from known IP only"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.your_ip_cidr]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "photoshare-sg" }
}

# ──────────────────────────────────────────────────
# EC2 Instance
# ──────────────────────────────────────────────────
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }
}

resource "aws_instance" "photoshare_ec2" {
  ami                    = data.aws_ami.ubuntu.id
  instance_type          = "t3.small"
  subnet_id              = aws_subnet.public_subnet.id
  vpc_security_group_ids = [aws_security_group.photoshare_sg.id]
  key_name               = var.key_pair_name

  root_block_device {
    volume_size = 20
    volume_type = "gp3"
    encrypted   = true
  }

  user_data = <<-EOF
    #!/bin/bash
    set -e
    apt-get update -y
    apt-get install -y ca-certificates curl gnupg
    install -m 0755 -d /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    chmod a+r /etc/apt/keyrings/docker.gpg
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null
    apt-get update -y
    apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    usermod -aG docker ubuntu
    mkdir -p /opt/photoshare
    chown ubuntu:ubuntu /opt/photoshare
    echo "✅ EC2 Docker setup complete"
  EOF

  tags = { Name = "photoshare-ec2" }
}

resource "aws_eip" "photoshare_eip" {
  instance = aws_instance.photoshare_ec2.id
  domain   = "vpc"
  tags     = { Name = "photoshare-eip" }
}

# ──────────────────────────────────────────────────
# Outputs
# ──────────────────────────────────────────────────
output "ec2_public_ip" {
  description = "Public IP address of the PhotoShare server"
  value       = aws_eip.photoshare_eip.public_ip
}

output "ec2_instance_id" {
  description = "EC2 Instance ID"
  value       = aws_instance.photoshare_ec2.id
}
