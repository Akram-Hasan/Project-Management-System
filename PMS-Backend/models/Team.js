const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Team name is required"],
      trim: true,
      maxlength: [100, "Team name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    teamLead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Team lead is required"],
    },
    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        role: {
          type: String,
          enum: ["lead", "senior", "junior", "intern"],
          default: "junior",
        },
        joinedAt: {
          type: Date,
          default: Date.now,
        },
        isActive: {
          type: Boolean,
          default: true,
        },
      },
    ],
    department: {
      type: String,
      enum: [
        "development",
        "design",
        "testing",
        "management",
        "hr",
        "marketing",
      ],
      required: [true, "Department is required"],
    },
    projects: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
      },
    ],
    skills: [
      {
        type: String,
        trim: true,
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
teamSchema.index({ teamLead: 1 });
teamSchema.index({ department: 1 });
teamSchema.index({ "members.user": 1 });

// Virtual for active member count
teamSchema.virtual("activeMemberCount").get(function () {
  return this.members.filter((member) => member.isActive).length;
});

// Method to add member
teamSchema.methods.addMember = function (userId, role = "junior") {
  // Check if user is already a member
  const existingMember = this.members.find(
    (member) => member.user.toString() === userId.toString()
  );

  if (existingMember) {
    throw new Error("User is already a team member");
  }

  this.members.push({
    user: userId,
    role: role,
  });

  return this.save();
};

// Method to remove member
teamSchema.methods.removeMember = function (userId) {
  this.members = this.members.filter(
    (member) => member.user.toString() !== userId.toString()
  );
  return this.save();
};

// Method to update member role
teamSchema.methods.updateMemberRole = function (userId, newRole) {
  const member = this.members.find(
    (member) => member.user.toString() === userId.toString()
  );

  if (!member) {
    throw new Error("User is not a team member");
  }

  member.role = newRole;
  return this.save();
};

// Method to check if user is team member
teamSchema.methods.isMember = function (userId) {
  return this.members.some(
    (member) => member.user.toString() === userId.toString() && member.isActive
  );
};

// Method to get member role
teamSchema.methods.getMemberRole = function (userId) {
  const member = this.members.find(
    (member) => member.user.toString() === userId.toString()
  );
  return member ? member.role : null;
};

module.exports = mongoose.model("Team", teamSchema);
