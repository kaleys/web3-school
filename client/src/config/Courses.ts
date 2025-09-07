/** @format */

export default {
  address: import.meta.env.VITE_COURSE_CONTRACT,
  abi: [
    {
      inputs: [
        {
          internalType: 'address',
          name: '_token',
          type: 'address'
        }
      ],
      stateMutability: 'nonpayable',
      type: 'constructor'
    },
    {
      anonymous: false,
      inputs: [
        {
          indexed: true,
          internalType: 'uint256',
          name: 'courseId',
          type: 'uint256'
        },
        {
          indexed: true,
          internalType: 'address',
          name: 'buyer',
          type: 'address'
        },
        {
          indexed: false,
          internalType: 'uint256',
          name: 'creatorPrice',
          type: 'uint256'
        },
        {
          indexed: false,
          internalType: 'uint256',
          name: 'fee',
          type: 'uint256'
        }
      ],
      name: 'CourseBought',
      type: 'event'
    },
    {
      anonymous: false,
      inputs: [
        {
          indexed: true,
          internalType: 'uint256',
          name: 'courseId',
          type: 'uint256'
        },
        {
          indexed: true,
          internalType: 'address',
          name: 'creator',
          type: 'address'
        },
        {
          indexed: false,
          internalType: 'uint256',
          name: 'price',
          type: 'uint256'
        }
      ],
      name: 'CourseCreated',
      type: 'event'
    },
    {
      inputs: [
        {
          internalType: 'uint256',
          name: 'courseId',
          type: 'uint256'
        }
      ],
      name: 'buyCourse',
      outputs: [],
      stateMutability: 'nonpayable',
      type: 'function'
    },
    {
      inputs: [
        {
          internalType: 'uint256',
          name: 'courseId',
          type: 'uint256'
        },
        {
          internalType: 'uint256',
          name: 'coursePrice',
          type: 'uint256'
        }
      ],
      name: 'createCourse',
      outputs: [],
      stateMutability: 'nonpayable',
      type: 'function'
    },
    {
      inputs: [],
      name: 'feePercent',
      outputs: [
        {
          internalType: 'uint256',
          name: '',
          type: 'uint256'
        }
      ],
      stateMutability: 'view',
      type: 'function'
    },
    {
      inputs: [
        {
          internalType: 'uint256',
          name: 'courseId',
          type: 'uint256'
        },
        {
          internalType: 'address',
          name: 'user',
          type: 'address'
        }
      ],
      name: 'hasBought',
      outputs: [
        {
          internalType: 'bool',
          name: '',
          type: 'bool'
        }
      ],
      stateMutability: 'view',
      type: 'function'
    },
    {
      inputs: [],
      name: 'owner',
      outputs: [
        {
          internalType: 'address',
          name: '',
          type: 'address'
        }
      ],
      stateMutability: 'view',
      type: 'function'
    },
    {
      inputs: [
        {
          internalType: 'uint256',
          name: '_feePercent',
          type: 'uint256'
        }
      ],
      name: 'setFeePercent',
      outputs: [],
      stateMutability: 'nonpayable',
      type: 'function'
    },
    {
      inputs: [],
      name: 'token',
      outputs: [
        {
          internalType: 'contract IERC20',
          name: '',
          type: 'address'
        }
      ],
      stateMutability: 'view',
      type: 'function'
    }
  ]
}
